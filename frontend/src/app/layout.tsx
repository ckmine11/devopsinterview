import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ultimate DevOps Interview Mastery Bundle | 900+ Questions ₹159",
  description:
    "Crack DevOps interviews with 900+ real interview questions covering Kubernetes, AWS, Docker, Linux, CI/CD, Terraform, Networking, DevSecOps, Git, Monitoring, Ansible. Only ₹159.",
  keywords: [
    "DevOps interview", "Kubernetes interview questions", "AWS DevOps", "Docker interview",
    "CI/CD questions", "Terraform interview", "Linux DevOps", "DevSecOps", "SRE interview",
  ],
  openGraph: {
    title: "Ultimate DevOps Interview Mastery Bundle",
    description: "900+ Real DevOps Interview Questions — Only ₹159",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: "#1a1a2e",
              color: "#f8f8ff",
              border: "1px solid rgba(124, 58, 237, 0.3)",
              borderRadius: "12px",
            },
            success: { iconTheme: { primary: "#7c3aed", secondary: "#fff" } },
            error: { iconTheme: { primary: "#ef4444", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
