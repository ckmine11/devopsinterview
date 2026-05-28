export interface User {
  _id: string;
  name: string;
  email: string;
  isPaid: boolean;
  downloadCount: number;
  purchaseDate: string | null;
  createdAt: string;
}

export interface Payment {
  _id: string;
  utr: string;
  transactionId: string;
  amount: number;
  status: "pending" | "approved" | "rejected" | "none";
  createdAt: string;
  approvedAt?: string | null;
  rejectedAt?: string | null;
}

export interface DownloadInfo {
  downloadCount: number;
  maxDownloads: number;
  remaining: number;
  canDownload: boolean;
  downloads: { downloadNumber: number; downloadedAt: string }[];
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PaymentFormData {
  utr: string;
  transactionId: string;
  screenshot?: File | null;
}
