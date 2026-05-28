"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { FileText, HelpCircle, Target, TrendingUp } from "lucide-react";

function Counter({ end, suffix = "" }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const duration = 1800;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, end]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const stats = [
  { icon: HelpCircle, value: 900, suffix: "+", label: "Interview Questions", desc: "Real questions from top companies" },
  { icon: FileText, value: 11, suffix: "", label: "Premium PDFs", desc: "Each topic covered in depth" },
  { icon: Target, value: 100, suffix: "%", label: "Real Scenarios", desc: "Production-level examples" },
  { icon: TrendingUp, value: 5, suffix: "★", label: "Rating", desc: "From working engineers" },
];

export default function Stats() {
  return (
    <section className="section-padding bg-[#0a0a12] border-y border-white/5">
      <div className="container-custom">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
              className="glass-card p-6 text-center group hover:border-violet-500/30 transition-all duration-300 hover:shadow-card-hover"
            >
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-violet-600/15 mb-4 group-hover:bg-violet-600/25 transition-colors">
                <stat.icon className="w-6 h-6 text-violet-400" />
              </div>
              <div className="text-4xl font-black brand-gradient-text mb-1">
                <Counter end={stat.value} suffix={stat.suffix} />
              </div>
              <div className="text-white font-semibold mb-1">{stat.label}</div>
              <div className="text-gray-500 text-xs">{stat.desc}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
