import type { Metadata } from 'next';
import './globals.css';
import BackgroundEarth from '@/components/BackgroundEarth';
import Link from 'next/link';
import { Send, ShieldCheck, Zap } from 'lucide-react';

export const metadata: Metadata = {
  title: 'WireTransfer — Simple, Fast & Secure File Sharing',
  description: 'Share files seamlessly up to 5GB with password protection and custom expiration times.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#06070a] text-slate-100 min-h-screen flex flex-col justify-between selection:bg-[#c8fa37] selection:text-black">
        <BackgroundEarth />

        {/* Top Floating Navbar */}
        <header className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-2 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-xl bg-[#1d1f27] border border-[#2e313d] group-hover:border-[#c8fa37]/60 flex items-center justify-center transition-colors shadow-sm">
              <Zap className="w-4 h-4 text-[#c8fa37] fill-[#c8fa37]/20" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white group-hover:text-neutral-200 transition-colors">
                WireTransfer
              </span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-[#c8fa37]/15 text-[#c8fa37] border border-[#c8fa37]/30">
                v1.0
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 bg-[#16171e]/80 border border-[#272933] px-3 py-1.5 rounded-full backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5 text-[#c8fa37]" />
              <span className="hidden sm:inline">End-to-End Encrypted</span>
              <span className="sm:hidden">Encrypted</span>
            </div>
          </div>
        </header>

        {/* Main Content View */}
        <main className="relative z-10 flex-1 flex items-center justify-center p-3 sm:p-6 md:p-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="relative z-20 w-full py-4 text-center text-xs text-neutral-500">
          <p>
            WireTransfer • Fast, secure & ephemeral file transfer up to 5GB
          </p>
        </footer>
      </body>
    </html>
  );
}
