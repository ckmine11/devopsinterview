"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BookOpen, Star, Zap } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.6, ease: "easeOut" } }),
};

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Animated mesh background */}
      <div className="absolute inset-0 mesh-bg" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[400px] h-[400px] rounded-full bg-indigo-600/8 blur-[100px] pointer-events-none" />

      {/* Floating orbs */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full bg-violet-400/40"
          style={{ left: `${10 + i * 15}%`, top: `${20 + i * 10}%` }}
          animate={{ y: [0, -20, 0], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 3 + i, repeat: Infinity, delay: i * 0.5 }}
        />
      ))}

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div
          custom={0} variants={fadeUp} initial="hidden" animate="show"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-600/15 border border-violet-500/25 text-violet-300 text-sm font-medium mb-8"
        >
          <Star className="w-4 h-4 fill-violet-400 text-violet-400" />
          Most Comprehensive DevOps Interview Bundle
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
        </motion.div>

        {/* Headline */}
        <motion.h1
          custom={1} variants={fadeUp} initial="hidden" animate="show"
          className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-[1.1]"
        >
          <span className="gradient-text">Crack DevOps Interviews</span>
          <br />
          <span className="brand-gradient-text">with 900+ Real Questions</span>
        </motion.h1>

        {/* Subheading */}
        <motion.p
          custom={2} variants={fadeUp} initial="hidden" animate="show"
          className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed"
        >
          Master <strong className="text-gray-200">Kubernetes, AWS, Docker, Linux, CI/CD, Terraform,</strong> Networking,
          DevSecOps, Git, Monitoring and more — from beginner to production-level expert.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          custom={3} variants={fadeUp} initial="hidden" animate="show"
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
        >
          <Link href="/auth/register" className="btn-primary flex items-center gap-2 text-lg px-8 py-4 animate-glow">
            <Zap className="w-5 h-5" />
            Buy Now — ₹159 Only
            <ArrowRight className="w-5 h-5" />
          </Link>
          <a href="#preview" className="btn-ghost flex items-center gap-2 text-lg px-8 py-4">
            <BookOpen className="w-5 h-5" />
            Preview Questions
          </a>
        </motion.div>

        {/* Social proof */}
        <motion.div
          custom={4} variants={fadeUp} initial="hidden" animate="show"
          className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500"
        >
          {[
            "✅ Instant after payment",
            "✅ PDF format, offline readable",
            "✅ 900+ questions with answers",
            "✅ Production scenarios included",
          ].map((item) => (
            <span key={item} className="text-gray-400">{item}</span>
          ))}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-600"
        >
          <div className="w-6 h-10 rounded-full border-2 border-gray-600 flex items-start justify-center pt-2">
            <div className="w-1 h-3 bg-gray-500 rounded-full animate-bounce" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
