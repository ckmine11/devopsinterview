"use client";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

export default function StickyBuyButton() {
  const [visible, setVisible] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (user?.isPaid) return null;

  const href = user ? "/payment" : "/auth/register";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-6 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none"
        >
          <Link
            href={href}
            className="pointer-events-auto btn-primary flex items-center gap-3 text-base px-8 py-4 shadow-[0_8px_40px_rgba(124,58,237,0.6)] hover:shadow-[0_8px_50px_rgba(124,58,237,0.8)]"
          >
            <ShoppingCart className="w-5 h-5" />
            Get Bundle ₹159
            <span className="hidden sm:inline text-violet-200 text-sm">— All 11 PDFs</span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
