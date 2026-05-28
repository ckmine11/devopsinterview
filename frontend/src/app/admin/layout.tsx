"use client";
// Admin auth is handled inside the page itself — no redirect needed here
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
