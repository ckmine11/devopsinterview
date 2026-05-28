"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Users, CreditCard, Download, DollarSign, Search,
  CheckCircle, XCircle, Loader2, LogOut, RefreshCw, ChevronLeft, ChevronRight,
} from "lucide-react";
import toast from "react-hot-toast";
import { adminAPI } from "@/lib/api";
import { formatDate, formatDateTime, statusColors } from "@/lib/utils";
import api from "@/lib/api";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

interface Stats {
  totalUsers: number;
  paidUsers: number;
  pendingPayments: number;
  totalDownloads: number;
  revenue: number;
  salesData: { _id: string; revenue: number; sales: number }[];
}

export default function AdminPage() {
  const router = useRouter();
  const [adminData, setAdminData] = useState<{ email: string; name: string } | null>(null);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const [tab, setTab] = useState<"overview" | "payments" | "users" | "coupons">("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [couponForm, setCouponForm] = useState({ code: "", discountPercentage: 30, maxUses: 20 });
  const [payments, setPayments] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [paymentPage, setPaymentPage] = useState(1);
  const [paymentPages, setPaymentPages] = useState(1);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // New State for Bulk Actions
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("adminToken") : null;
    const name = typeof window !== "undefined" ? localStorage.getItem("adminName") : null;
    const email = typeof window !== "undefined" ? localStorage.getItem("adminEmail") : null;
    if (token && name && email) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setAdminData({ name, email });
      setIsLoggedIn(true);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await adminAPI.getStats();
      setStats(res.data.data);
    } catch (_) {}
  }, []);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = { page: String(paymentPage), limit: "15" };
      if (statusFilter) params.status = statusFilter;
      const res = await adminAPI.getPayments(params);
      setPayments(res.data.data.payments);
      setPaymentPages(res.data.data.pages);
      setSelectedPayments([]); // Clear selection on fetch
    } catch (_) { toast.error("Failed to fetch payments"); }
    finally { setLoading(false); }
  }, [paymentPage, statusFilter]);

  const fetchCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getCoupons();
      setCoupons(res.data.data.coupons);
    } catch (_) {}
    finally { setLoading(false); }
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search) params.search = search;
      const res = await adminAPI.getUsers(params);
      setUsers(res.data.data.users);
    } catch (_) {}
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => {
    if (!isLoggedIn) return;
    fetchStats();
    if (tab === "payments") fetchPayments();
    if (tab === "users") fetchUsers();
    if (tab === "coupons") fetchCoupons();
  }, [isLoggedIn, tab, fetchStats, fetchPayments, fetchUsers, fetchCoupons]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    try {
      const { data } = await adminAPI.login(loginForm);
      const token = data.data.token;
      localStorage.setItem("adminToken", token);
      localStorage.setItem("adminName", data.data.admin.name);
      localStorage.setItem("adminEmail", data.data.admin.email);
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setAdminData({ name: data.data.admin.name, email: data.data.admin.email });
      setIsLoggedIn(true);
      toast.success("Welcome, Admin!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally { setLoginLoading(false); }
  };

  const handleLogout = async () => {
    try { await adminAPI.logout(); } catch (_) {}
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminName");
    localStorage.removeItem("adminEmail");
    delete api.defaults.headers.common["Authorization"];
    setIsLoggedIn(false);
  };

  const handleApprove = async (id: string) => {
    setActionLoading(id);
    try {
      await adminAPI.approvePayment(id);
      toast.success("Payment approved!");
      fetchPayments();
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally { setActionLoading(null); }
  };

  const handleReject = async (id: string) => {
    setActionLoading(id + "_reject");
    try {
      await adminAPI.rejectPayment(id, "Payment could not be verified");
      toast.success("Payment rejected");
      fetchPayments();
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed");
    } finally { setActionLoading(null); }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminAPI.createCoupon(couponForm);
      toast.success("Coupon created!");
      setCouponForm({ code: "", discountPercentage: 30, maxUses: 20 });
      fetchCoupons();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to create coupon");
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if(!confirm("Are you sure?")) return;
    try {
      await adminAPI.deleteCoupon(id);
      toast.success("Coupon deleted!");
      fetchCoupons();
    } catch (err: any) {
      toast.error("Failed to delete coupon");
    }
  };

  const handleBulkAction = async (action: "approve" | "reject") => {
    if (!selectedPayments.length) return;
    setBulkLoading(true);
    try {
      await adminAPI.bulkPaymentAction(selectedPayments, action);
      toast.success(`Successfully processed ${selectedPayments.length} payments`);
      setSelectedPayments([]);
      fetchPayments();
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Bulk action failed");
    } finally {
      setBulkLoading(false);
    }
  };

  const toggleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedPayments(payments.filter(p => p.status === "pending").map(p => p._id));
    } else {
      setSelectedPayments([]);
    }
  };

  const exportToCSV = (data: any[], type: "payments" | "users") => {
    if (!data.length) return toast.error("No data to export");
    
    let formattedData: any[] = [];
    if (type === "payments") {
      formattedData = data.map(p => ({
        "User Name": p.userId?.name || "N/A",
        "User Email": p.userId?.email || "N/A",
        "UTR": p.utr || "N/A",
        "Transaction ID": p.transactionId || "N/A",
        "Status": p.status ? p.status.toUpperCase() : "N/A",
        "Date": formatDateTime(p.createdAt)
      }));
    } else {
      formattedData = data.map(u => ({
        "Name": u.name || "N/A",
        "Email": u.email || "N/A",
        "Account Type": u.isPaid ? "PAID" : "FREE",
        "Downloads": u.downloadCount || 0,
        "Joined Date": formatDateTime(u.createdAt)
      }));
    }

    const headers = Object.keys(formattedData[0]);
    const csvContent = [
      headers.join(","),
      ...formattedData.map(row => headers.map(h => `"${row[h] || ""}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${type}-export-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#07070f] flex items-center justify-center px-4 mesh-bg">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-black gradient-text mb-2">Admin Panel</h1>
            <p className="text-gray-500">DevOps Mastery — Admin Access</p>
          </div>
          <div className="glass-card p-8">
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Admin Email</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Password</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <button type="submit" disabled={loginLoading} className="btn-primary w-full flex items-center justify-center gap-2">
                {loginLoading ? <><Loader2 className="w-5 h-5 animate-spin" /> Logging in...</> : "Login as Admin"}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  const statCards = [
    { label: "Total Users", value: stats?.totalUsers ?? "—", icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Paid Users", value: stats?.paidUsers ?? "—", icon: CreditCard, color: "text-green-400", bg: "bg-green-400/10" },
    { label: "Pending Payments", value: stats?.pendingPayments ?? "—", icon: CreditCard, color: "text-yellow-400", bg: "bg-yellow-400/10" },
    { label: "Revenue", value: stats?.revenue ? `₹${stats.revenue}` : "—", icon: DollarSign, color: "text-violet-400", bg: "bg-violet-400/10" },
    { label: "Total Downloads", value: stats?.totalDownloads ?? "—", icon: Download, color: "text-teal-400", bg: "bg-teal-400/10" },
  ];

  return (
    <div className="min-h-screen bg-[#07070f]">
      <nav className="border-b border-white/5 bg-[#0a0a12]/90 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="text-white font-bold">Admin Panel</span>
          <div className="flex items-center gap-4">
            <span className="text-gray-400 text-sm hidden sm:block">{adminData?.email}</span>
            <button onClick={handleLogout} className="flex items-center gap-2 text-gray-400 hover:text-white text-sm">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        {/* Tab Switcher */}
        <div className="flex gap-2">
          {(["overview", "payments", "users", "coupons"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all ${
                tab === t ? "bg-violet-600 text-white" : "text-gray-400 hover:text-white border border-white/10"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {statCards.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass-card p-5"
                >
                  <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center mb-3`}>
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <div className={`text-2xl font-black ${s.color}`}>{s.value}</div>
                  <div className="text-gray-500 text-xs mt-1">{s.label}</div>
                </motion.div>
              ))}
            </div>

            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-6">Revenue Trend (Last 30 Days)</h3>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.salesData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                    <XAxis dataKey="_id" stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#ffffff50" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#0f0f16", borderColor: "#ffffff10", borderRadius: "8px" }}
                      itemStyle={{ color: "#fff" }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Payments */}
        {tab === "payments" && (
          <div className="glass-card p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-white">Payment Requests</h2>
                {selectedPayments.length > 0 && (
                  <div className="flex items-center gap-2 bg-violet-500/10 px-3 py-1.5 rounded-lg border border-violet-500/20">
                    <span className="text-sm font-medium text-violet-300">{selectedPayments.length} selected</span>
                    <button onClick={() => handleBulkAction("approve")} disabled={bulkLoading} className="text-xs bg-green-500/20 text-green-400 px-3 py-1.5 rounded-lg hover:bg-green-500/30 flex items-center gap-1">
                      {bulkLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />} Approve
                    </button>
                    <button onClick={() => handleBulkAction("reject")} disabled={bulkLoading} className="text-xs bg-red-500/20 text-red-400 px-3 py-1.5 rounded-lg hover:bg-red-500/30 flex items-center gap-1">
                      {bulkLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />} Reject
                    </button>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => exportToCSV(payments, "payments")} className="text-gray-400 hover:text-white border border-white/10 rounded-xl px-3 py-2 text-sm flex items-center gap-2">
                  <Download className="w-4 h-4" /> CSV
                </button>
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPaymentPage(1); }}
                  className="input-field py-2 text-sm w-36 bg-[#0f0f16] text-white border-white/10 appearance-none focus:outline-none focus:ring-1 focus:ring-violet-500 cursor-pointer"
                  style={{ backgroundImage: `url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', backgroundSize: '1em' }}
                >
                  <option value="" className="bg-[#0f0f16] text-white">All Status</option>
                  <option value="pending" className="bg-[#0f0f16] text-white">Pending</option>
                  <option value="approved" className="bg-[#0f0f16] text-white">Approved</option>
                  <option value="rejected" className="bg-[#0f0f16] text-white">Rejected</option>
                </select>
                <button onClick={fetchPayments} className="p-2 text-gray-400 hover:text-white border border-white/10 rounded-xl">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-500 border-b border-white/5 text-left">
                        <th className="pb-3 pr-4 w-10">
                          <input 
                            type="checkbox" 
                            onChange={toggleSelectAll} 
                            checked={selectedPayments.length > 0 && selectedPayments.length === payments.filter(p=>p.status==="pending").length} 
                            className="rounded border-gray-600 bg-transparent text-violet-500 focus:ring-violet-500" 
                          />
                        </th>
                        <th className="pb-3 pr-4">User</th>
                        <th className="pb-3 pr-4">UTR</th>
                        <th className="pb-3 pr-4">Date</th>
                        <th className="pb-3 pr-4">Status</th>
                        <th className="pb-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                          <td className="py-3 pr-4">
                            {p.status === "pending" && (
                              <input 
                                type="checkbox" 
                                checked={selectedPayments.includes(p._id)} 
                                onChange={(e) => {
                                  if (e.target.checked) setSelectedPayments(prev => [...prev, p._id]);
                                  else setSelectedPayments(prev => prev.filter(id => id !== p._id));
                                }} 
                                className="rounded border-gray-600 bg-transparent text-violet-500 focus:ring-violet-500" 
                              />
                            )}
                          </td>
                          <td className="py-3 pr-4">
                            <div className="text-white font-medium">{p.userId?.name || "—"}</div>
                            <div className="text-gray-500 text-xs">{p.userId?.email}</div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className="font-mono text-gray-300 text-xs">{p.utr}</div>
                            <div className="text-gray-500 text-xs">{p.transactionId}</div>
                          </td>
                          <td className="py-3 pr-4 text-gray-400 text-xs">{formatDateTime(p.createdAt)}</td>
                          <td className="py-3 pr-4">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${statusColors[p.status]}`}>
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3">
                            {p.status === "pending" && (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleApprove(p._id)}
                                  disabled={!!actionLoading}
                                  className="flex items-center gap-1 bg-green-500/15 hover:bg-green-500/25 text-green-400 border border-green-500/30 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                                >
                                  {actionLoading === p._id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle className="w-3 h-3" />}
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleReject(p._id)}
                                  disabled={!!actionLoading}
                                  className="flex items-center gap-1 bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                                >
                                  {actionLoading === p._id + "_reject" ? <Loader2 className="w-3 h-3 animate-spin" /> : <XCircle className="w-3 h-3" />}
                                  Reject
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Pagination */}
                {paymentPages > 1 && (
                  <div className="flex items-center justify-center gap-3 mt-4">
                    <button onClick={() => setPaymentPage(p => Math.max(1, p - 1))} disabled={paymentPage === 1} className="p-2 text-gray-400 hover:text-white disabled:opacity-30">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-gray-400 text-sm">Page {paymentPage} of {paymentPages}</span>
                    <button onClick={() => setPaymentPage(p => Math.min(paymentPages, p + 1))} disabled={paymentPage === paymentPages} className="p-2 text-gray-400 hover:text-white disabled:opacity-30">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Coupons */}
        {tab === "coupons" && (
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h2 className="text-xl font-bold text-white mb-4">Create New Promo Code</h2>
              <form onSubmit={handleCreateCoupon} className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-1">Code</label>
                  <input required type="text" value={couponForm.code} onChange={e=>setCouponForm({...couponForm, code: e.target.value.toUpperCase()})} placeholder="e.g. DEVOPS30" className="input-field py-2" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-1">Discount (%)</label>
                  <input required type="number" min="1" max="100" value={couponForm.discountPercentage} onChange={e=>setCouponForm({...couponForm, discountPercentage: Number(e.target.value)})} className="input-field py-2" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm text-gray-400 mb-1">Max Uses</label>
                  <input required type="number" min="1" value={couponForm.maxUses} onChange={e=>setCouponForm({...couponForm, maxUses: Number(e.target.value)})} className="input-field py-2" />
                </div>
                <button type="submit" className="btn-primary py-2 px-6 whitespace-nowrap">Create</button>
              </form>
            </div>

            <div className="glass-card p-6">
              <h2 className="text-xl font-bold text-white mb-6">Active Coupons</h2>
              {loading ? (
                <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-gray-500 border-b border-white/5 text-left">
                        <th className="pb-3 pr-4">Code</th>
                        <th className="pb-3 pr-4">Discount</th>
                        <th className="pb-3 pr-4">Uses (Current / Max)</th>
                        <th className="pb-3 pr-4">Created</th>
                        <th className="pb-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {coupons.map((c) => (
                        <tr key={c._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                          <td className="py-3 pr-4 text-white font-bold tracking-wider">{c.code}</td>
                          <td className="py-3 pr-4 text-green-400">{c.discountPercentage}% OFF</td>
                          <td className="py-3 pr-4">
                            <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden mt-1">
                              <div className={`h-full ${c.currentUses >= c.maxUses ? 'bg-red-500' : 'bg-violet-500'}`} style={{ width: `${Math.min((c.currentUses / c.maxUses) * 100, 100)}%` }} />
                            </div>
                            <div className="text-gray-400 text-xs mt-1">{c.currentUses} / {c.maxUses} uses</div>
                          </td>
                          <td className="py-3 pr-4 text-gray-500 text-xs">{formatDate(c.createdAt)}</td>
                          <td className="py-3">
                            <button onClick={() => handleDeleteCoupon(c._id)} className="text-red-400 hover:bg-red-500/20 px-3 py-1 rounded transition-colors">Delete</button>
                          </td>
                        </tr>
                      ))}
                      {coupons.length === 0 && (
                        <tr><td colSpan={5} className="py-8 text-center text-gray-500">No coupons created yet</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Users */}
        {tab === "users" && (
          <div className="glass-card p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-bold text-white">Users</h2>
              <div className="flex items-center gap-3">
                <button onClick={() => exportToCSV(users, "users")} className="text-gray-400 hover:text-white border border-white/10 rounded-xl px-3 py-2 text-sm flex items-center gap-2">
                  <Download className="w-4 h-4" /> CSV
                </button>
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search users..."
                    className="input-field pl-9 py-2 text-sm w-48"
                  />
                </div>
                <button onClick={fetchUsers} className="p-2 text-gray-400 hover:text-white border border-white/10 rounded-xl">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
            {loading ? (
              <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-500 border-b border-white/5 text-left">
                      <th className="pb-3 pr-4">Name</th>
                      <th className="pb-3 pr-4">Email</th>
                      <th className="pb-3 pr-4">Joined</th>
                      <th className="pb-3 pr-4">Paid</th>
                      <th className="pb-3">Downloads</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id} className="border-b border-white/5 hover:bg-white/[0.02]">
                        <td className="py-3 pr-4 text-white font-medium">{u.name}</td>
                        <td className="py-3 pr-4 text-gray-400 text-xs">{u.email}</td>
                        <td className="py-3 pr-4 text-gray-500 text-xs">{formatDate(u.createdAt)}</td>
                        <td className="py-3 pr-4">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${u.isPaid ? "text-green-400 bg-green-400/10 border-green-400/20" : "text-gray-400 bg-gray-400/10 border-gray-400/20"}`}>
                            {u.isPaid ? "Paid" : "Free"}
                          </span>
                        </td>
                        <td className="py-3 text-gray-400 text-xs">{u.downloadCount} / 3</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
