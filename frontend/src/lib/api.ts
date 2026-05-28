import axios from "axios";
import toast from "react-hot-toast";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_URL}/api`,
  withCredentials: true,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (!window.location.pathname.includes("/auth")) {
          window.location.href = "/auth/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post("/auth/register", data),
  login: (data: { email: string; password: string }) =>
    api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  me: () => api.get("/auth/me"),
  refresh: () => api.get("/auth/refresh"),
  forgotPassword: (email: string) => api.post("/auth/forgot-password", { email }),
  resetPassword: (data: any) => api.post("/auth/reset-password", data),
};

export const paymentAPI = {
  submit: (data: any) => api.post("/payment/submit", data),
  getStatus: () => api.get("/payment/status"),
  getHistory: () => api.get("/payment/history"),
  validateCoupon: (code: string) => api.post("/coupons/validate", { code }),
};

// Download
export const downloadAPI = {
  getInfo: () => api.get("/download/info"),
  downloadBundle: async () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    const res = await fetch(`${API_URL}/api/download/bundle`, {
      method: "GET",
      credentials: "include",
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || "Download failed");
    }
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Ultimate-DevOps-Interview-Mastery-Bundle.zip";
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },
};

// Admin
export const adminAPI = {
  login: (data: { email: string; password: string }) =>
    api.post("/admin/login", data),
  logout: () => api.post("/admin/logout"),
  getStats: () => api.get("/admin/stats"),
  getUsers: (params?: Record<string, string>) =>
    api.get("/admin/users", { params }),
  getPayments: (params?: Record<string, string>) =>
    api.get("/admin/payments", { params }),
  approvePayment: (id: string) => api.patch(`/admin/payments/${id}/approve`),
  rejectPayment: (id: string, reason?: string) => api.patch(`/admin/payments/${id}/reject`, { reason }),
  bulkPaymentAction: (paymentIds: string[], action: "approve" | "reject") => api.post("/admin/payments/bulk", { paymentIds, action }),
  getCoupons: () => api.get("/admin/coupons"),
  createCoupon: (data: { code: string; discountPercentage: number; maxUses: number }) => api.post("/admin/coupons", data),
  deleteCoupon: (id: string) => api.delete(`/admin/coupons/${id}`),
};

export default api;
