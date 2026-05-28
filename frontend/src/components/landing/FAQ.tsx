"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    q: "How do I access the bundle after payment?",
    a: "After submitting your payment (UTR/Transaction ID), our admin verifies it manually via Telegram. Once approved — usually within 30 minutes to 2 hours — your dashboard instantly unlocks the download button. You'll see a real-time status update on your dashboard.",
  },
  {
    q: "How does payment verification work?",
    a: "Scan the UPI QR code and pay ₹159. Then submit your UTR number and Transaction ID on the payment page. Our admin receives an instant Telegram notification and clicks Approve. Your dashboard updates automatically once approved. You don't need to refresh.",
  },
  {
    q: "Can I download the bundle again?",
    a: "Yes! You can download up to 3 times. If you need more downloads due to device changes or technical issues, contact us at trenddecoded769@gmail.com and we'll reset your count. Your purchase never expires.",
  },
  {
    q: "What is the refund policy?",
    a: "We don't offer refunds for digital products once downloaded. However, if payment is submitted but not yet approved, we can cancel it immediately. If you have issues after purchase, contact support — we'll make it right.",
  },
  {
    q: "What format are the PDFs in?",
    a: "All PDFs are in standard PDF format, readable on any device — PC, Mac, Android, iOS. The bundle is delivered as a single ZIP file containing all 11 PDFs, organized by topic. Total size is approximately 15-25 MB.",
  },
  {
    q: "Do I need to create an account?",
    a: "Yes, a free account is required to process your payment and manage your download. Registration takes less than 30 seconds with just your name, email, and password.",
  },
];

export default function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="faq" className="section-padding">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-violet-400 font-semibold text-sm uppercase tracking-widest mb-3 block">FAQ</span>
          <h2 className="text-4xl sm:text-5xl font-black gradient-text mb-4">Frequently Asked</h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">Everything you need to know before buying.</p>
        </motion.div>

        <div className="max-w-2xl mx-auto space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07 }}
              className={`glass-card overflow-hidden transition-all duration-300 ${
                open === i ? "border-violet-500/40" : "hover:border-white/10"
              }`}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left"
              >
                <span className="text-white font-medium pr-4">{faq.q}</span>
                <motion.span
                  animate={{ rotate: open === i ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="text-violet-400 flex-shrink-0"
                >
                  <ChevronDown className="w-5 h-5" />
                </motion.span>
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-gray-400 text-sm leading-relaxed border-t border-white/5 pt-4">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
