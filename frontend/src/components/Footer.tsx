import Link from "next/link";
import { Zap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#05050e]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">DevOps Mastery</span>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed">
              The most comprehensive DevOps interview preparation bundle. 900+ questions, 11 PDFs, ₹159.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><a href="#topics" className="hover:text-gray-300 transition-colors">Topics Covered</a></li>
              <li><a href="#preview" className="hover:text-gray-300 transition-colors">Preview Questions</a></li>
              <li><a href="#why" className="hover:text-gray-300 transition-colors">Why Buy?</a></li>
              <li><a href="#faq" className="hover:text-gray-300 transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Account</h4>
            <ul className="space-y-2 text-sm text-gray-500">
              <li><Link href="/auth/register" className="hover:text-gray-300 transition-colors">Get Bundle ₹159</Link></li>
              <li><Link href="/auth/login" className="hover:text-gray-300 transition-colors">Login</Link></li>
              <li><Link href="/dashboard" className="hover:text-gray-300 transition-colors">Dashboard</Link></li>
              <li><a href="mailto:trenddecoded769@gmail.com" className="hover:text-gray-300 transition-colors">Support</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-600">
          <span>© {new Date().getFullYear()} DevOps Mastery. All rights reserved.</span>
          <span>Digital product — No refunds after download. <a href="mailto:trenddecoded769@gmail.com" className="text-violet-400 hover:text-violet-300">Contact support</a> for issues.</span>
        </div>
      </div>
    </footer>
  );
}
