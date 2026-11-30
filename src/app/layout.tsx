import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import BackgroundEarth from '@/components/BackgroundEarth';
import Link from 'next/link';
import { Zap } from 'lucide-react';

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
  description: 'Share files seamlessly up to 5GB with optional password protection and custom expiration times.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
      <body className="bg-[#06070a] text-zinc-100 min-h-screen flex flex-col justify-between font-sans selection:bg-[#c8fa37] selection:text-[#090a0d] overflow-x-hidden">
        <BackgroundEarth />

        {/* Clean Top Navigation Bar */}
        <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#06070a] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-[10px] bg-[#161820] border border-white/[0.1] group-hover:border-[#c8fa37]/50 flex items-center justify-center transition-colors duration-150">
              <Zap className="w-4 h-4 text-[#c8fa37]" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-white group-hover:text-zinc-200 transition-colors duration-150">
              WireTransfer
            </span>
          </Link>

          <p className="text-xs text-zinc-400 tracking-wide whitespace-nowrap shrink-0">
            <span className="hidden sm:inline">Encrypted transfer</span>
            <span className="sm:hidden">Encrypted</span>
            <span className="mx-2 text-zinc-600" aria-hidden="true">·</span>
            <span className="font-medium tabular-nums text-zinc-300">5 GB max</span>
          </p>
        </header>

        {/* Main Content Area */}
        <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-4 sm:py-8">
          {children}
        </main>

        {/* Quiet Footer */}
        <footer className="relative z-20 w-full px-5 py-5 text-center text-xs text-zinc-500">
          <p className="tracking-wide">
            WireTransfer
            <span className="mx-2 text-zinc-700" aria-hidden="true">·</span>
            Fast, private, expiring file delivery
          </p>
        </footer>
      </body>
    </html>
  );
}
