const TelegramBot = require("node-telegram-bot-api");
const fs = require("fs");
const Payment = require("../models/Payment");
const User = require("../models/User");
const { sendEmail, getReceiptTemplate } = require("../utils/email");

let bot = null;

const initBot = (isPrimary = true) => {
  if (!process.env.TELEGRAM_BOT_TOKEN) {
    console.warn("[Telegram] Bot token not set — skipping init");
    return;
  }

  // Initialize bot for ALL processes so they can SEND messages.
  // But ONLY enable polling on the Primary process to avoid conflicts.
  bot = new TelegramBot(process.env.TELEGRAM_BOT_TOKEN, { polling: isPrimary });

  if (isPrimary) {
    bot.on("polling_error", (err) => console.error("[Telegram] Polling error:", err.message));

    bot.on("callback_query", async (query) => {
      const { data, message, from } = query;
      if (!data) return;
      
      // Security check: Only allow callbacks from the configured admin chat
      if (message.chat.id.toString() !== process.env.TELEGRAM_ADMIN_CHAT_ID) {
        console.warn(`[Security] Unauthorized Telegram callback attempt from chat ${message.chat.id}`);
        return;
      }

      const sep = data.indexOf("_");
      if (sep === -1) return;
      const action = data.slice(0, sep);
      const paymentId = data.slice(sep + 1);

      if (action !== "approve" && action !== "reject") return;

      try {
        const payment = await Payment.findById(paymentId);

        if (!payment) {
          await bot.answerCallbackQuery(query.id, { text: "❌ Payment not found" });
          return;
        }
        if (payment.status !== "pending") {
          await bot.answerCallbackQuery(query.id, { text: `⚠️ Already ${payment.status}` });
          return;
        }

        const ist = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });

        if (action === "approve") {
          payment.status = "approved";
          payment.approvedAt = new Date();
          await payment.save();

          const user = await User.findByIdAndUpdate(payment.userId, {
            isPaid: true,
            purchaseDate: new Date(),
          }, { new: true });

          // Send Receipt Email
          if (user) {
            sendEmail({
              to: user.email,
              subject: "Payment Approved! 🎉 - DevOps Mastery",
              html: getReceiptTemplate(user.name),
            }).catch(err => console.error("Receipt email error:", err));
          }

          await bot.answerCallbackQuery(query.id, { text: "✅ Approved! User can now download." });

          // Edit the original message to show approved status
          const caption = (message.caption || message.text || "") +
            `\n\n✅ <b>APPROVED</b> by ${escapeHtml(from.first_name)}\n🕐 ${ist}`;

          try {
            if (message.photo) {
              await bot.editMessageCaption(caption, {
                chat_id: message.chat.id,
                message_id: message.message_id,
                parse_mode: "HTML",
                reply_markup: { inline_keyboard: [] },
              });
            } else {
              await bot.editMessageText(caption, {
                chat_id: message.chat.id,
                message_id: message.message_id,
                parse_mode: "HTML",
                reply_markup: { inline_keyboard: [] },
              });
            }
          } catch (_) {}

          console.log(`[Telegram] Payment ${paymentId} approved by ${from.first_name}`);

        } else {
          payment.status = "rejected";
          payment.rejectedAt = new Date();
          await payment.save();

          await bot.answerCallbackQuery(query.id, { text: "❌ Rejected." });

          const caption = (message.caption || message.text || "") +
            `\n\n❌ <b>REJECTED</b> by ${escapeHtml(from.first_name)}\n🕐 ${ist}`;

          try {
            if (message.photo) {
              await bot.editMessageCaption(caption, {
                chat_id: message.chat.id,
                message_id: message.message_id,
                parse_mode: "HTML",
                reply_markup: { inline_keyboard: [] },
              });
            } else {
              await bot.editMessageText(caption, {
                chat_id: message.chat.id,
                message_id: message.message_id,
                parse_mode: "HTML",
                reply_markup: { inline_keyboard: [] },
              });
            }
          } catch (_) {}

          console.log(`[Telegram] Payment ${paymentId} rejected by ${from.first_name}`);
        }
      } catch (err) {
        console.error("[Telegram] Callback error:", err.message);
        try { await bot.answerCallbackQuery(query.id, { text: "⚠️ Error — check server logs" }); } catch (_) {}
      }
    });

    console.log("[Telegram] Bot polling initialized on primary process");
  } else {
    console.log("[Telegram] Bot initialized for sending on worker process");
  }
};

const sendPaymentNotification = async ({ paymentId, userName, email, utr, transactionId, screenshotPath }) => {
  if (!bot || !process.env.TELEGRAM_ADMIN_CHAT_ID) {
    console.warn("[Telegram] Cannot send notification — bot or chat ID not configured");
    return null;
  }

  const ist = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

  const inlineKeyboard = {
    inline_keyboard: [
      [
        { text: "✅ Approve", callback_data: `approve_${paymentId}` },
        { text: "❌ Reject",  callback_data: `reject_${paymentId}` },
      ],
    ],
  };

  const text = `🚨 <b>New Payment Request</b>

👤 <b>Name:</b> ${escapeHtml(userName)}
📧 <b>Email:</b> ${escapeHtml(email)}
💰 <b>Amount:</b> ₹159
🔑 <b>UTR:</b> <code>${escapeHtml(utr)}</code>
🧾 <b>Transaction ID:</b> <code>${escapeHtml(transactionId)}</code>
🕐 <b>Time (IST):</b> ${ist}`;

  try {
    let sent;

    // ✅ If screenshot uploaded — send as PHOTO with caption + approve/reject buttons
    if (screenshotPath && fs.existsSync(screenshotPath)) {
      sent = await bot.sendPhoto(chatId, screenshotPath, {
        caption: text,
        parse_mode: "HTML",
        reply_markup: inlineKeyboard,
      });
    } else {
      // No screenshot — send as text message
      const textWithNote = text + `\n📷 <b>Screenshot:</b> ❌ Not uploaded`;
      sent = await bot.sendMessage(chatId, textWithNote, {
        parse_mode: "HTML",
        reply_markup: inlineKeyboard,
      });
    }

    return sent.message_id;
  } catch (err) {
    console.error("[Telegram] Send error:", err.message);
    return null;
  }
};

const escapeHtml = (text) =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

module.exports = { initBot, sendPaymentNotification };
