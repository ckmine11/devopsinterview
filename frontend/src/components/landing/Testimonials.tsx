"use client";
import { motion } from "framer-motion";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    role: "DevOps Engineer @ Swiggy",
    avatar: "PS",
    color: "from-violet-600 to-indigo-600",
    stars: 5,
    text: "Cleared my SRE interview at Swiggy after going through the Kubernetes and Linux PDFs. The questions were spot-on — I saw at least 30% of these exact questions. Worth every rupee!",
  },
  {
    name: "Rahul Mehta",
    role: "Platform Engineer @ Razorpay",
    avatar: "RM",
    color: "from-blue-600 to-cyan-600",
    stars: 5,
    text: "The Terraform and CI/CD sections are gold. Production scenarios, architectural decisions, Atlantis workflow questions — all covered. Helped me crack a senior role.",
  },
  {
    name: "Ankit Joshi",
    role: "Cloud Engineer @ TCS",
    avatar: "AJ",
    color: "from-emerald-600 to-teal-600",
    stars: 5,
    text: "As a fresher, I was overwhelmed. This bundle gave me a structured path. The AWS DevOps section alone covered 80% of what was asked in my interview. Highly recommend!",
  },
  {
    name: "Sneha Patel",
    role: "SRE @ Flipkart",
    avatar: "SP",
    color: "from-rose-600 to-pink-600",
    stars: 5,
    text: "DevSecOps + Monitoring PDFs are exceptional. Prometheus, Grafana, OWASP, SAST/DAST — all covered with real commands. Got a 40% salary hike after clearing my SRE interview.",
  },
  {
    name: "Vikas Kumar",
    role: "DevOps Lead @ Infosys",
    avatar: "VK",
    color: "from-amber-600 to-orange-600",
    stars: 5,
    text: "Bought it for my team of 5. Everyone used it before their performance review interviews. All 5 got promotions or external job offers. The Git and Ansible sections are underrated.",
  },
  {
    name: "Divya Nair",
    role: "Site Reliability Engineer",
    avatar: "DN",
    color: "from-purple-600 to-violet-600",
    stars: 5,
    text: "The Docker networking questions are incredibly detailed. Multi-stage builds, security scanning, overlay networks — things you only learn on the job, now in one PDF.",
  },
];

export default function Testimonials() {
  return (
    <section className="section-padding bg-[#0a0a12]">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-violet-400 font-semibold text-sm uppercase tracking-widest mb-3 block">Testimonials</span>
          <h2 className="text-4xl sm:text-5xl font-black gradient-text mb-4">Engineers Who Cracked It</h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Join hundreds of DevOps professionals who leveled up with this bundle.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-6 hover:border-white/15 transition-all duration-300"
            >
              <div className="flex items-center gap-1 mb-4">
                {[...Array(t.stars)].map((_, j) => (
                  <Star key={j} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-6">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${t.color} flex items-center justify-center text-white text-sm font-bold flex-shrink-0`}>
                  {t.avatar}
                </div>
                <div>
                  <div className="text-white font-semibold text-sm">{t.name}</div>
                  <div className="text-gray-500 text-xs">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
