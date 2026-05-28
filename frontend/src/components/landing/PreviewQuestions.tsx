"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

const questions = [
  {
    q: "What is the difference between a Deployment and a StatefulSet in Kubernetes?",
    a: "A Deployment manages stateless applications — pods are interchangeable, have random names, and share the same PersistentVolume. A StatefulSet manages stateful applications needing stable network identities and persistent storage. Each pod gets a predictable name (e.g., app-0, app-1) and its own PVC. Use StatefulSets for databases like MongoDB, Cassandra, Elasticsearch. Deployments are for web servers, APIs, microservices.",
    tag: "Kubernetes",
  },
  {
    q: "Explain Blue-Green deployment vs Canary deployment. When do you use each?",
    a: "Blue-Green: You maintain two identical production environments (blue=active, green=new). Traffic is switched all-at-once from blue to green after testing. Easy rollback. Requires 2x infrastructure cost. Best for major version upgrades needing instant cutover.\n\nCanary: Gradually route a small % of traffic (5-10%) to the new version, monitor metrics, then increase progressively. Reduces blast radius. Best for risky changes where you need real user feedback before full rollout. Used heavily in Netflix, Google, Amazon.",
    tag: "CI/CD",
  },
  {
    q: "How does Docker networking work? Explain bridge, host, and overlay networks.",
    a: "Bridge (default): Creates a virtual network on the host. Containers on the same bridge can communicate. External traffic needs port mapping (-p 80:80). Best for single-host setups.\n\nHost: Container shares the host's network stack. No isolation. Better performance, no NAT overhead. Use for high-performance network tools.\n\nOverlay: Spans multiple Docker hosts. Used in Docker Swarm/Kubernetes. Creates a distributed virtual network. Containers on different hosts communicate transparently. Uses VXLAN encapsulation.",
    tag: "Docker",
  },
  {
    q: "What is a Terraform state file and why is remote state important?",
    a: "Terraform state (.tfstate) tracks the mapping between your config and real infrastructure. It stores resource IDs, metadata, and dependencies. Without state, Terraform can't know what already exists.\n\nRemote state (S3+DynamoDB, Terraform Cloud) is critical for teams because: (1) Prevents concurrent modifications with state locking (2) Secure centralized storage — never store secrets in local state (3) Enables state sharing between modules and teams (4) Disaster recovery. Always use remote backend in production. Use workspaces for environment separation.",
    tag: "Terraform",
  },
  {
    q: "How do you debug a CrashLoopBackOff pod in Kubernetes?",
    a: "Step-by-step approach:\n1. kubectl describe pod <name> — check Events section for root cause\n2. kubectl logs <pod> — check current logs\n3. kubectl logs <pod> --previous — check previous container logs (crash history)\n4. Check resource limits — OOMKilled means memory limit too low\n5. kubectl exec -it <pod> -- sh — if pod briefly starts, exec in\n6. Check liveness/readiness probe config — incorrect paths cause restarts\n7. Check image tag — 'latest' can pull different code\n8. Check ConfigMaps/Secrets — missing env vars cause startup failures\n9. Look at Exit Code: 1=app error, 137=OOMKilled, 143=SIGTERM",
    tag: "Kubernetes",
  },
];

export default function PreviewQuestions() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <section id="preview" className="section-padding bg-[#0a0a12]">
      <div className="container-custom">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-violet-400 font-semibold text-sm uppercase tracking-widest mb-3 block">Free Preview</span>
          <h2 className="text-4xl sm:text-5xl font-black gradient-text mb-4">Sample Questions</h2>
          <p className="text-gray-400 text-lg max-w-xl mx-auto">
            Taste the quality. These are 5 of 900+ detailed questions with production-level answers.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto space-y-3">
          {questions.map((q, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className={`glass-card overflow-hidden transition-all duration-300 ${
                open === i ? "border-violet-500/40 shadow-card-hover" : "hover:border-white/10"
              }`}
            >
              <button
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full flex items-start justify-between p-5 text-left"
              >
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-xs font-semibold text-violet-400 bg-violet-500/15 px-2 py-1 rounded-full whitespace-nowrap mt-0.5">
                    {q.tag}
                  </span>
                  <span className="text-white font-medium leading-relaxed">{q.q}</span>
                </div>
                <span className="ml-4 text-gray-400 flex-shrink-0">
                  {open === i ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </span>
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
                    <div className="px-5 pb-5 border-t border-white/5 pt-4">
                      <p className="text-gray-300 leading-relaxed whitespace-pre-line text-sm">{q.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <p className="text-gray-500 mb-6">895+ more questions like these, organized by topic with detailed answers.</p>
          <a href="/auth/register" className="btn-primary inline-flex items-center gap-2">
            Get All 900+ Questions — ₹159
          </a>
        </motion.div>
      </div>
    </section>
  );
}
