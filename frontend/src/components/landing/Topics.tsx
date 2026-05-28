"use client";
import { motion } from "framer-motion";

const topics = [
  { emoji: "☸️", name: "Kubernetes", count: "120+", color: "from-blue-500/20 to-cyan-500/10", border: "hover:border-blue-500/40" },
  { emoji: "☁️", name: "AWS DevOps", count: "100+", color: "from-orange-500/20 to-yellow-500/10", border: "hover:border-orange-500/40" },
  { emoji: "🐧", name: "Linux", count: "80+", color: "from-yellow-500/20 to-green-500/10", border: "hover:border-yellow-500/40" },
  { emoji: "🐳", name: "Docker", count: "70+", color: "from-blue-600/20 to-blue-400/10", border: "hover:border-blue-400/40" },
  { emoji: "🏗️", name: "Terraform", count: "75+", color: "from-purple-500/20 to-violet-500/10", border: "hover:border-purple-500/40" },
  { emoji: "🔄", name: "CI/CD", count: "85+", color: "from-green-500/20 to-emerald-500/10", border: "hover:border-green-500/40" },
  { emoji: "🌿", name: "Git & VCS", count: "60+", color: "from-rose-500/20 to-pink-500/10", border: "hover:border-rose-500/40" },
  { emoji: "🌐", name: "Networking", count: "70+", color: "from-teal-500/20 to-cyan-500/10", border: "hover:border-teal-500/40" },
  { emoji: "📊", name: "Monitoring", count: "65+", color: "from-indigo-500/20 to-blue-500/10", border: "hover:border-indigo-500/40" },
  { emoji: "🔐", name: "DevSecOps", count: "70+", color: "from-red-500/20 to-rose-500/10", border: "hover:border-red-500/40" },
  { emoji: "🤖", name: "Ansible", count: "55+", color: "from-slate-500/20 to-gray-500/10", border: "hover:border-slate-400/40" },
];

export default function Topics() {
  return (
    <section id="topics" className="section-padding">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-violet-400 font-semibold text-sm uppercase tracking-widest mb-3 block">Topics Covered</span>
          <h2 className="text-4xl sm:text-5xl font-black gradient-text mb-4">Everything You Need</h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            11 comprehensive PDFs covering every critical DevOps topic asked in real interviews.
          </p>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {topics.map((topic, i) => (
            <motion.div
              key={topic.name}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className={`glass-card p-5 ${topic.border} transition-all duration-300 cursor-default group`}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${topic.color} flex items-center justify-center mb-3 text-2xl group-hover:scale-110 transition-transform`}>
                {topic.emoji}
              </div>
              <h3 className="text-white font-semibold mb-1">{topic.name}</h3>
              <p className="text-gray-500 text-sm">{topic.count} questions</p>
            </motion.div>
          ))}

          {/* Special card for full bundle */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: topics.length * 0.06 }}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className="glass-card p-5 border-violet-500/30 bg-gradient-to-br from-violet-600/15 to-indigo-600/10 hover:shadow-card-hover transition-all duration-300"
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet-600/40 to-indigo-600/40 flex items-center justify-center mb-3 text-2xl">
              🎯
            </div>
            <h3 className="text-white font-semibold mb-1">All 11 PDFs</h3>
            <p className="text-violet-400 text-sm font-semibold">₹159 Bundle</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
