'use client';

import React, { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Mail, Loader2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

interface LoginFormProps {
  nextPath: string;
  authError: string | null;
}

export default function LoginForm({ nextPath, authError }: LoginFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    authError ? 'That sign-in link has expired. Request a new one.' : null
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSending(true);
    setErrorMessage(null);

    try {
      const callbackUrl = new URL('/auth/callback', window.location.origin);
      callbackUrl.searchParams.set('next', nextPath);
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: callbackUrl.toString(),
          shouldCreateUser: true,
        },
      });

      if (error) throw error;
      setSent(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Could not send your sign-in link.'
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] animate-subtle-in">
      <Link
        href="/plans"
        className="mb-6 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#555761] transition-colors hover:text-[#161820] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]/60"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to plans
      </Link>

      <section
        aria-labelledby="login-title"
        className="rounded-3xl border border-[#d4d4d8] bg-white p-6 text-[#161820] shadow-[0_24px_64px_-32px_rgba(22,24,32,0.24)] sm:p-8"
      >
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#059669]/20 bg-[#059669]/10 text-[#047857]">
          <Mail className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 id="login-title" className="text-xl font-semibold tracking-tight">
          Sign in to manage your plan
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#555761]">
          We’ll email you a secure sign-in link. No password needed.
        </p>

        {sent ? (
          <p role="status" className="mt-6 rounded-xl border border-[#059669]/20 bg-[#059669]/[0.06] p-4 text-sm leading-relaxed text-[#047857]">
            Check your inbox for a sign-in link. You can return to this page after signing in.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6">
            <label htmlFor="account-email" className="mb-1.5 block text-xs font-medium text-[#555761]">
              Email address
            </label>
            <input
              id="account-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-11 w-full rounded-xl border border-[#d4d4d8] bg-[#f7f7f8] px-3.5 text-sm text-[#161820] placeholder:text-[#777982] transition-colors focus:border-[#059669] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#059669]/20"
            />

            {errorMessage && (
              <p role="alert" className="mt-3 text-sm text-rose-700">
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSending || !email.trim()}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#059669] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#047857] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Sending link…
                </>
              ) : (
                'Email me a sign-in link'
              )}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
