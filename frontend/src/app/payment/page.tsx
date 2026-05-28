"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Copy, Upload, Loader2, CheckCircle, Info, Smartphone, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { QRCodeSVG } from "qrcode.react";
import { paymentAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";

const UPI_ID   = "chandanck95@axl";
const UPI_NAME = "DevOps Mastery";
const BASE_AMOUNT = 159;

export default function PaymentPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [form, setForm] = useState({ utr: "", transactionId: "" });
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Coupon state
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; finalPrice: number } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [couponMessage, setCouponMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);

  const currentAmount = appliedCoupon ? appliedCoupon.finalPrice : BASE_AMOUNT;
  // Standard UPI deep-link — dynamically generated with currentAmount
  const upiUrl = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(UPI_NAME)}&am=${currentAmount}&cu=INR&tn=${encodeURIComponent("DevOps Interview Bundle")}`;

  useEffect(() => {
    if (!user) { router.push("/auth/login"); return; }
    if (user.isPaid) { router.push("/dashboard"); return; }
  }, [user, router]);

  const copyUPI = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    toast.success("UPI ID copied!");
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    setCouponMessage(null);
    try {
      const res = await paymentAPI.validateCoupon(couponCode);
      setAppliedCoupon(res.data.data);
      setCouponMessage({ type: 'success', text: 'Coupon applied! 🎉' });
      toast.success("Promo code applied!");
    } catch (err: any) {
      setAppliedCoupon(null);
      setCouponMessage({ type: 'error', text: err.response?.data?.message || 'Invalid coupon' });
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.utr.trim())           return toast.error("UTR number is required");
    if (!form.transactionId.trim()) return toast.error("Transaction ID is required");

    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("utr", form.utr.trim());
      fd.append("transactionId", form.transactionId.trim());
      if (screenshot) fd.append("screenshot", screenshot);
      if (appliedCoupon) fd.append("couponCode", appliedCoupon.code);

      await paymentAPI.submit(fd);
      toast.success("Payment submitted! Waiting for admin verification...");
      router.push("/dashboard");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070f] mesh-bg py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <h1 className="text-4xl font-black gradient-text mb-2">Complete Your Purchase</h1>
          <p className="text-gray-400">Scan QR → Pay ₹{currentAmount} → Submit details → Get instant access</p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* ── QR Code Section ── */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-8 flex flex-col h-full">
            <h2 className="text-xl font-bold text-white mb-6 text-center">Step 1: Scan &amp; Pay</h2>

            {/* Promo Code Section */}
            <div className="mb-6 p-4 bg-white/5 border border-white/10 rounded-xl">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
                <Tag className="w-4 h-4 text-violet-400" />
                Have a Promo Code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. DEVOPS30"
                  className="input-field flex-1"
                  disabled={!!appliedCoupon || validatingCoupon}
                />
                {!appliedCoupon ? (
                  <button 
                    type="button" 
                    onClick={handleApplyCoupon}
                    disabled={validatingCoupon || !couponCode}
                    className="bg-violet-600 hover:bg-violet-700 text-white px-4 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    {validatingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : "Apply"}
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => { setAppliedCoupon(null); setCouponCode(""); setCouponMessage(null); }}
                    className="bg-red-500/20 text-red-400 border border-red-500/20 hover:bg-red-500/30 px-4 rounded-xl text-sm font-medium transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>
              {couponMessage && (
                <div className={`mt-2 text-xs font-medium ${couponMessage.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                  {couponMessage.text}
                </div>
              )}
            </div>

            <div className="flex flex-col items-center flex-grow">
              {/* Dynamic UPI QR code */}
              <div className="bg-white rounded-2xl p-5 mb-6 shadow-glow-brand">
                <QRCodeSVG
                  value={upiUrl}
                  size={200}
                  bgColor="#ffffff"
                  fgColor="#000000"
                  level="M"
                  includeMargin={false}
                />
              </div>

              <p className="text-gray-500 text-xs mb-5 flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-violet-400" />
                Works with GPay, PhonePe, Paytm &amp; all UPI apps
              </p>

              <div className="w-full space-y-3 mb-6">
                {/* UPI ID row */}
                <div className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 border border-white/10">
                  <div>
                    <div className="text-xs text-gray-500 mb-0.5">UPI ID</div>
                    <div className="text-white font-mono font-semibold tracking-wide">{UPI_ID}</div>
                  </div>
                  <button
                    onClick={copyUPI}
                    className="text-violet-400 hover:text-violet-300 transition-colors p-1.5 rounded-lg hover:bg-violet-500/10"
                    title="Copy UPI ID"
                  >
                    {copied
                      ? <CheckCircle className="w-5 h-5 text-green-400" />
                      : <Copy className="w-5 h-5" />}
                  </button>
                </div>

                {/* Amount row */}
                <div className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3 border border-white/10">
                  <div>
                    <div className="text-xs text-gray-500 mb-0.5">Exact Amount</div>
                    <div className="flex items-center gap-2">
                      <div className="text-2xl font-black brand-gradient-text">₹{currentAmount}</div>
                      {appliedCoupon && (
                        <div className="text-sm text-gray-500 line-through">₹{BASE_AMOUNT}</div>
                      )}
                    </div>
                  </div>
                  <div className="text-green-400 text-xs font-medium bg-green-400/10 px-2 py-1 rounded-full border border-green-400/20">
                    One-time only
                  </div>
                </div>
              </div>

              <div className="mt-auto p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl w-full">
                <div className="flex items-start gap-2 text-yellow-300 text-xs">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>
                    Pay <strong>exactly ₹{currentAmount}</strong>. After payment, note your <strong>UTR / Ref number</strong> from your app and fill it in Step 2.
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* ── Form Section ── */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="glass-card p-8 flex flex-col h-full">
            <h2 className="text-xl font-bold text-white mb-6">Step 2: Submit Details</h2>

            <form onSubmit={handleSubmit} className="space-y-5 flex-grow">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  UTR / Reference Number <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.utr}
                  onChange={(e) => setForm({ ...form, utr: e.target.value })}
                  placeholder="e.g. 407823456789"
                  className="input-field"
                  required
                />
                <p className="text-gray-600 text-xs mt-1">
                  12-digit UTR number shown in your UPI app after payment
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Transaction ID <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.transactionId}
                  onChange={(e) => setForm({ ...form, transactionId: e.target.value })}
                  placeholder="e.g. TXN20240101123456"
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Payment Screenshot
                  <span className="text-gray-500 font-normal ml-1">(optional)</span>
                </label>
                <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-white/10 rounded-xl cursor-pointer hover:border-violet-500/40 hover:bg-violet-500/5 transition-all">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
                  />
                  {screenshot ? (
                    <div className="text-center">
                      <CheckCircle className="w-6 h-6 text-green-400 mx-auto mb-1" />
                      <p className="text-green-400 text-xs font-medium truncate max-w-[200px]">{screenshot.name}</p>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500">
                      <Upload className="w-6 h-6 mx-auto mb-1" />
                      <p className="text-xs">Click to upload image</p>
                    </div>
                  )}
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-4 mt-2 text-base flex items-center justify-center gap-2"
              >
                {loading
                  ? <><Loader2 className="w-5 h-5 animate-spin" /> Submitting...</>
                  : `Submit ₹${currentAmount} Payment →`}
              </button>
            </form>

            <p className="text-center text-gray-600 text-xs mt-4">
              Verified within 30 min – 2 hours.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
