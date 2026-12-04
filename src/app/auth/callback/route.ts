import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getSafeInternalPath } from '@/lib/redirects';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  if (!code) {
    return NextResponse.redirect(new URL('/login?error=missing_code', request.url));
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(new URL('/login?error=sign_in_failed', request.url));
  }

  const nextPath = getSafeInternalPath(request.nextUrl.searchParams.get('next'));
  return NextResponse.redirect(new URL(nextPath, request.url));
}
