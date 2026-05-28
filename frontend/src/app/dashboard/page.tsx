"use client";
import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Download, Package, Clock, CheckCircle, XCircle, Loader2, LogOut, Home, AlertTriangle } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import { paymentAPI, downloadAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { authAPI } from "@/lib/api";
import { Payment, DownloadInfo } from "@/types";
import { formatDate, formatDateTime, statusColors, statusLabels } from "@/lib/utils";

export default function DashboardPage() {
  const router = useRouter();
  const { user, setUser, clearAuth } = useAuthStore();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<string>("none");
  const [downloadInfo, setDownloadInfo] = useState<DownloadInfo | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [history, setHistory] = useState<Payment[]>([]);
  const initialLoadDone = useRef(false);

  useEffect(() => {
    if (!user) { router.push("/auth/login"); }
  }, [user, router]);

  const fetchUserAndDownloadInfo = useCallback(async () => {
    const userRes = await authAPI.refresh();
    const freshUser = userRes.data.data.user;
    setUser(freshUser);
    if (freshUser.isPaid) {
      const [dlRes, histRes] = await Promise.all([
        downloadAPI.getInfo(),
        paymentAPI.getHistory(),
      ]);
      setDownloadInfo(dlRes.data.data);
      setHistory(histRes.data.data.payments);
    }
  }, [setUser]);

  const fetchStatus = useCallback(async () => {
    try {
      const statusRes = await paymentAPI.getStatus();
      const { status, payment: p } = statusRes.data.data;
      setPaymentStatus((prev) => {
        if (prev !== "approved" && status === "approved") {
          fetchUserAndDownloadInfo();
        }
        return status;
      });
      setPayment(p);
    } catch (_) {}
  }, [fetchUserAndDownloadInfo]);

  // Initial load — runs once when user is first available
  useEffect(() => {
    if (!user || initialLoadDone.current) return;
    initialLoadDone.current = true;
    (async () => {
      try {
        const [statusRes] = await Promise.all([
          paymentAPI.getStatus(),
          fetchUserAndDownloadInfo(),
        ]);
        const { status, payment: p } = statusRes.data.data;
        setPaymentStatus(status);
        setPayment(p);
      } catch (_) {}
    })();
  }, [user, fetchUserAndDownloadInfo]);

  // Poll only payment status every 3 seconds when pending
  useEffect(() => {
    if (paymentStatus !== "pending") return;
    const interval = setInterval(fetchStatus, 3000);
    return () => clearInterval(interval);
  }, [paymentStatus, fetchStatus]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadAPI.downloadBundle();
      toast.success("Download started!");
      fetchStatus();
    } catch (err: any) {
      toast.error(err.message || "Download failed");
    } finally {
      setDownloading(false);
    }
  };

  const handleLogout = async () => {
    try { await authAPI.logout(); } catch (_) {}
    clearAuth();
    router.push("/");
  };

  if (!user) return null;

  const isPaid = user.isPaid;

  return (
    <div className="min-h-screen bg-[#07070f] mesh-bg">
      {/* Header */}
      <nav className="border-b border-white/5 bg-[#0a0a12]/80 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="text-violet-400 hover:text-violet-300 flex items-center gap-2 text-sm">
            <Home className="w-4 h-4" /> Home
          </Link>
          <span className="text-white font-semibold text-sm hidden sm:block">Dashboard</span>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 py-10 space-y-6">
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <h1 className="text-2xl font-black text-white mb-1">Hello, {user.name} 👋</h1>
          <p className="text-gray-400 text-sm">{user.email}</p>
          <div className="mt-3">
            <span className={`inline-flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full border ${statusColors[paymentStatus] || statusColors.none}`}>
              {paymentStatus === "approved" && <CheckCircle className="w-4 h-4" />}
              {paymentStatus === "rejected" && <XCircle className="w-4 h-4" />}
              {paymentStatus === "pending" && <Loader2 className="w-4 h-4 animate-spin" />}
              {statusLabels[paymentStatus] || statusLabels.none}
            </span>
          </div>
        </motion.div>

        {/* Pending waiting screen */}
        <AnimatePresence>
          {paymentStatus === "pending" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-10 text-center border-yellow-500/20"
            >
              <div className="relative inline-flex mb-6">
                <div className="w-20 h-20 rounded-full bg-yellow-500/15 flex items-center justify-center">
                  <Clock className="w-10 h-10 text-yellow-400" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-[#07070f] animate-spin" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Waiting for Payment Verification</h2>
              <p className="text-gray-400 mb-2">Your payment has been submitted. Admin is reviewing it.</p>
              <p className="text-gray-500 text-sm">This page updates automatically every 3 seconds. No need to refresh.</p>
              <div className="flex justify-center gap-1 mt-6">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full bg-yellow-400"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Success - Download */}
        <AnimatePresence>
          {isPaid && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card p-8 border-violet-500/30 bg-gradient-to-br from-violet-600/10 to-indigo-600/5"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-violet-600/20 flex items-center justify-center flex-shrink-0">
                    <Package className="w-7 h-7 text-violet-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">Ultimate DevOps Interview Mastery Bundle</h2>
                    <p className="text-gray-400 text-sm mt-1">11 PDFs • 900+ Questions • Lifetime Access</p>
                    <p className="text-gray-500 text-xs mt-1">Purchased on {formatDate(user.purchaseDate)}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <button
                    onClick={handleDownload}
                    disabled={downloading || !downloadInfo?.canDownload}
                    className="btn-primary flex items-center gap-2 px-6 py-3 whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {downloading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5" />}
                    {downloading ? "Downloading..." : "Download Bundle"}
                  </button>
                  {downloadInfo && (
                    <span className="text-xs text-gray-500">
                      {downloadInfo.remaining > 0
                        ? `${downloadInfo.remaining} download${downloadInfo.remaining !== 1 ? "s" : ""} remaining`
                        : "Download limit reached"}
                    </span>
                  )}
                </div>
              </div>

              {downloadInfo && downloadInfo.remaining === 0 && (
                <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <div className="flex items-start gap-2 text-red-400 text-sm">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>Download limit (3) reached. Contact <a href="mailto:trenddecoded769@gmail.com" className="underline">trenddecoded769@gmail.com</a> for reset.</span>
                  </div>
                </div>
              )}

              {downloadInfo && downloadInfo.downloads.length > 0 && (
                <div className="mt-5 pt-5 border-t border-white/5">
                  <h3 className="text-sm font-semibold text-gray-400 mb-3">Download History</h3>
                  <div className="space-y-2">
                    {downloadInfo.downloads.map((d) => (
                      <div key={d.downloadNumber} className="flex items-center justify-between text-sm">
                        <span className="text-gray-400">Download #{d.downloadNumber}</span>
                        <span className="text-gray-600">{formatDateTime(d.downloadedAt)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 text-xs text-gray-600">
                    {user.downloadCount} of 3 downloads used
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Not purchased */}
        {paymentStatus === "none" && !isPaid && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 text-center"
          >
            <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">You haven't purchased the bundle yet</h2>
            <p className="text-gray-400 mb-6 text-sm">Get all 11 DevOps interview PDFs with 900+ questions for just ₹159.</p>
            <Link href="/payment" className="btn-primary inline-flex items-center gap-2">
              Buy Now — ₹159 →
            </Link>
          </motion.div>
        )}

        {/* Rejected */}
        {paymentStatus === "rejected" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 text-center border-red-500/20"
          >
            <XCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Payment Rejected</h2>
            <p className="text-gray-400 mb-2">Your payment could not be verified.</p>
            <p className="text-gray-500 text-sm mb-6">
              If this was a mistake, contact <a href="mailto:trenddecoded769@gmail.com" className="text-violet-400 underline">trenddecoded769@gmail.com</a> with your UTR.
            </p>
            <Link href="/payment" className="btn-primary inline-flex items-center gap-2">
              Try Again
            </Link>
          </motion.div>
        )}

        {/* Payment History */}
        {history.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4">Purchase History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-500 border-b border-white/5">
                    <th className="text-left pb-3">Date</th>
                    <th className="text-left pb-3">Amount</th>
                    <th className="text-left pb-3">UTR</th>
                    <th className="text-left pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="space-y-2">
                  {history.map((p) => (
                    <tr key={p._id} className="border-b border-white/5">
                      <td className="py-3 text-gray-400">{formatDate(p.createdAt)}</td>
                      <td className="py-3 text-white font-medium">₹{p.amount}</td>
                      <td className="py-3 text-gray-400 font-mono text-xs">{p.utr}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[p.status]}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
