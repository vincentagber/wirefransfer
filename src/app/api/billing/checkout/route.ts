import { Bachs } from '@bachs/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/supabase/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser();
    if (!user?.email) {
      return NextResponse.json(
        { error: 'Sign in before choosing a paid plan.' },
        { status: 401 }
      );
    }

    const { plan } = (await request.json()) as { plan?: string };
    if (plan !== 'pro') {
      return NextResponse.json({ error: 'Unknown plan.' }, { status: 400 });
    }

    const apiKey = process.env.BACHS_API_KEY;
    const productId = process.env.BACHS_PRO_MONTHLY_PRODUCT_ID;
    if (!apiKey || !productId) {
      return NextResponse.json(
        { error: 'Bachs checkout is not configured. Add the API key and Pro product ID.' },
        { status: 503 }
      );
    }

    const bachs = new Bachs({ apiKey });
    const appUrl = process.env.APP_URL;
    const checkout = await bachs.checkoutSessions.create(
      {
        product_cart: [{ product_id: productId, quantity: 1 }],
        customer: { email: user.email, name: user.user_metadata.full_name ?? user.email },
        billing_currency: 'USD',
        metadata: { user_id: user.id, plan: 'pro' },
        ...(appUrl && !/localhost|127\.0\.0\.1/.test(new URL(appUrl).hostname)
          ? {
              success_url: `${appUrl.replace(/\/$/, '')}/billing/complete`,
              cancel_url: `${appUrl.replace(/\/$/, '')}/plans`,
            }
          : {}),
      },
      { idempotencyKey: `checkout-${user.id}-${crypto.randomUUID()}` }
    );

    return NextResponse.json({ checkoutUrl: checkout.checkout_url });
  } catch (error) {
    console.error('Unable to create Bachs checkout:', error);
    return NextResponse.json(
      { error: 'Could not start checkout. Please try again.' },
      { status: 502 }
    );
  }
}
