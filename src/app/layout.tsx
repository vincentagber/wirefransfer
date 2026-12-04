import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import NetworkGridBackground from '@/components/NetworkGridBackground';
import Link from 'next/link';
import { LockKeyhole } from 'lucide-react';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WireTransfer — Fast & Secure Ephemeral File Sharing',
  description: 'Share files up to 2 GB per file (3 GB per transfer) on Free, or 10 GB per file (20 GB per transfer) with Pro, with optional password protection and custom expiration times.',
  icons: {
    icon: '/wiretransfer-icon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
        <body className="bg-white text-[#161820] min-h-screen flex flex-col justify-between font-sans selection:bg-[#059669] selection:text-white overflow-x-hidden">
        <NetworkGridBackground />

        {/* Clean Top Navigation Bar */}
        <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-white whitespace-nowrap shrink-0"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#161820] shadow-sm transition-transform duration-150 group-hover:scale-[1.03]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <path
                  d="M4.5 8.5L8.5 17.5L12 10.5L15.5 17.5L19.5 7.5"
                  stroke="#ffffff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M16 6.5H20.25V10.75"
                  stroke="#10b981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="text-[18px] sm:text-[19px] font-bold tracking-tight text-[#161820] leading-none">
              Wire<span className="text-[#059669]">Transfer</span>
            </span>
          </Link>

          <div className="inline-flex items-center gap-2 text-xs text-[#161820] whitespace-nowrap shrink-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#059669]/25 bg-[#059669]/10">
              <LockKeyhole className="h-3.5 w-3.5 text-[#047857]" strokeWidth={2.2} />
            </span>
            <span className="hidden sm:inline">End-to-end encrypted</span>
            <span className="sm:hidden">Encrypted</span>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-8">
          {children}
        </main>

        {/* Quiet Footer */}
        <footer className="relative z-20 w-full px-5 py-5 text-center text-xs text-[#777982]">
          <p className="tracking-wide">
            Copyright 2026 WireTransfer | All Rights Reserved
          </p>
        </footer>
      </body>
    </html>
  );
}
