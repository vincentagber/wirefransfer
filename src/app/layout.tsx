import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import NetworkGridBackground from '@/components/NetworkGridBackground';
import Link from 'next/link';
import Image from 'next/image';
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
  title: 'Wirefransfe — Fast & Secure Ephemeral File Sharing',
  description: 'Share files seamlessly up to 5GB with optional password protection and custom expiration times.',
  icons: {
    icon: '/wirefransfe-logo-original.png',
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
      className={`dark ${plusJakartaSans.variable} ${jetBrainsMono.variable}`}
    >
        <body className="bg-white text-[#161820] min-h-screen flex flex-col justify-between font-sans selection:bg-[#c8fa37] selection:text-[#161820] overflow-x-hidden">
        <NetworkGridBackground />

        {/* Clean Top Navigation Bar */}
        <header className="relative z-20 w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between gap-6">
          <Link
            href="/"
            className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c8fa37]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-white whitespace-nowrap shrink-0"
          >
            <Image
              src="/wirefransfe-logo-header.png"
              alt="Wirefransfe"
              width={633}
              height={121}
              priority
              className="h-10 w-auto sm:h-12 object-contain"
            />
          </Link>

          <div className="inline-flex items-center gap-2 text-xs text-[#161820] whitespace-nowrap shrink-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#c8fa37]/25 bg-[#c8fa37]/10">
              <LockKeyhole className="h-3.5 w-3.5 text-[#c8fa37]" strokeWidth={2.2} />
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
            Wirefransfe
            <span className="mx-2 text-zinc-700" aria-hidden="true">·</span>
            Fast, private, expiring file delivery
          </p>
        </footer>
      </body>
    </html>
  );
}
