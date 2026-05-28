const { Queue, Worker } = require("bullmq");
const { getRedis } = require("../config/redis");
const { sendPaymentNotification } = require("../telegram/bot");

let paymentQueue = null;
let paymentWorker = null;

const initPaymentQueue = () => {
  const redis = getRedis();
  if (!redis) {
    console.warn("[Queue] Redis not available — Telegram notifications will be sent inline");
    return;
  }

  const connection = { host: "redis", port: 6379 };

  paymentQueue = new Queue("payment-notifications", { connection });

  paymentWorker = new Worker(
    "payment-notifications",
    async (job) => {
      const { paymentId, userName, email, utr, transactionId, hasScreenshot } = job.data;
      const msgId = await sendPaymentNotification({ paymentId, userName, email, utr, transactionId, hasScreenshot });
      return { msgId };
    },
    { connection, concurrency: 2 }
  );

  paymentWorker.on("completed", (job) => console.log(`[Queue] Job ${job.id} completed`));
  paymentWorker.on("failed", (job, err) => console.error(`[Queue] Job ${job?.id} failed:`, err.message));

  console.log("[Queue] Payment notification queue initialized");
};

const queuePaymentNotification = async (data) => {
  if (paymentQueue) {
    await paymentQueue.add("notify-admin", data, { attempts: 3, backoff: { type: "exponential", delay: 5000 } });
  } else {
    await sendPaymentNotification(data);
  }
};

module.exports = { initPaymentQueue, queuePaymentNotification };
