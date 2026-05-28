"use client";
import { motion } from "framer-motion";
import { CheckCircle, Code2, Layers, Shield, Terminal, Zap } from "lucide-react";

const reasons = [
  {
    icon: CheckCircle,
    title: "Real Interview Questions",
    desc: "Questions asked at top companies like Google, Amazon, Microsoft, Flipkart, Razorpay, and more. Not theoretical — actual interview patterns.",
    color: "text-green-400",
    bg: "bg-green-400/10",
  },
  {
    icon: Layers,
    title: "Production-Level Explanations",
    desc: "Every answer explains not just the what, but the why and how it works at scale in real production systems.",
    color: "text-blue-400",
    bg: "bg-blue-400/10",
  },
  {
    icon: Terminal,
    title: "CLI Commands & Examples",
    desc: "Practical kubectl, docker, terraform, git, linux commands with real-world flags and options you'll actually use.",
    color: "text-violet-400",
    bg: "bg-violet-400/10",
  },
  {
    icon: Zap,
    title: "Advanced Scenarios",
    desc: "Debugging scenarios, incident response, architecture decisions, and trade-off discussions for senior roles.",
    color: "text-yellow-400",
    bg: "bg-yellow-400/10",
  },
  {
    icon: Code2,
    title: "Beginner to Advanced",
    desc: "Carefully structured from basic to expert-level. Whether you're a fresher or a 5-year veteran, you'll find value.",
    color: "text-pink-400",
    bg: "bg-pink-400/10",
  },
  {
    icon: Shield,
    title: "One-Time Payment",
    desc: "No subscription. Pay ₹159 once, download up to 3 times, use forever. Update your preparation for every interview.",
    color: "text-teal-400",
    bg: "bg-teal-400/10",
  },
];

export default function WhyBuy() {
  return (
    <section id="why" className="section-padding">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-violet-400 font-semibold text-sm uppercase tracking-widest mb-3 block">Why This Bundle?</span>
          <h2 className="text-4xl sm:text-5xl font-black gradient-text mb-4">Built for Engineers Who Want to Win</h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Not just a question bank — a complete preparation system designed by engineers, for engineers.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((reason, i) => (
            <motion.div
              key={reason.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="glass-card p-6 hover:border-white/15 hover:shadow-card-hover transition-all duration-300"
            >
              <div className={`w-12 h-12 rounded-xl ${reason.bg} flex items-center justify-center mb-4`}>
                <reason.icon className={`w-6 h-6 ${reason.color}`} />
              </div>
              <h3 className="text-white font-bold text-lg mb-2">{reason.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{reason.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Pricing CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="inline-block glass-card p-8 border-violet-500/30 shadow-glow-brand">
            <div className="text-gray-400 text-sm mb-2">Complete Bundle — One-Time</div>
            <div className="text-6xl font-black brand-gradient-text mb-2">₹159</div>
            <div className="text-gray-500 text-sm mb-6">All 11 PDFs • 900+ Questions • Lifetime Access</div>
            <a href="/auth/register" className="btn-primary text-lg px-10 py-4 animate-glow inline-block">
              Get Instant Access →
            </a>
            <div className="mt-4 text-xs text-gray-600">Download within minutes of payment approval</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
