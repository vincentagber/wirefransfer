import { BachsWebhookError, webhooks, type WebhookEvent } from '@bachs/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';

export const runtime = 'nodejs';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function getSubscriptionFields(event: WebhookEvent) {
  const data = event.data;
  const metadata = isRecord(data.metadata) ? data.metadata : null;
  const customer = isRecord(data.customer) ? data.customer : null;
  const userId = getString(metadata?.user_id);
  const subscriptionId = getString(data.subscription_id) ?? getString(data.id);
  const productId = getString(data.product_id);
  const status =
    event.type === 'customer.subscription.deleted'
      ? 'canceled'
      : getString(data.status);
  if (!userId || !subscriptionId || !productId || !status) return null;

  return {
    userId,
    subscriptionId,
    productId,
    status,
    customerId: getString(customer?.customer_id),
    currentPeriodEnd: getString(data.current_period_end),
    cancelAtPeriodEnd: data.cancel_at_period_end === true,
  };
}

export async function POST(request: NextRequest) {
  const secret = process.env.BACHS_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'Webhook is not configured.' }, { status: 503 });
  }

  const rawBody = await request.text();
  let event: WebhookEvent;
  try {
    event = webhooks.constructEvent(rawBody, request.headers, secret);
  } catch (error) {
    if (error instanceof BachsWebhookError) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 400 });
    }
    throw error;
  }

  if (
    event.type !== 'customer.subscription.created' &&
    event.type !== 'customer.subscription.updated' &&
    event.type !== 'customer.subscription.deleted'
  ) {
    return NextResponse.json({ received: true });
  }

  const subscription = getSubscriptionFields(event);
  if (!subscription) {
    return NextResponse.json(
      { error: 'Subscription event is missing required fields.' },
      { status: 400 }
    );
  }

  const expectedProductId = process.env.BACHS_PRO_MONTHLY_PRODUCT_ID;
  if (!expectedProductId) {
    return NextResponse.json({ error: 'Pro product is not configured.' }, { status: 503 });
  }
  if (subscription.productId !== expectedProductId) {
    console.error('Ignoring Bachs subscription event for an unconfigured product.');
    return NextResponse.json({ received: true });
  }

  try {
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.rpc('apply_bachs_subscription_event', {
      p_event_id: event.id,
      p_event_type: event.type,
      p_event_created_at: event.created_at,
      p_user_id: subscription.userId,
      p_subscription_id: subscription.subscriptionId,
      p_customer_id: subscription.customerId,
      p_product_id: subscription.productId,
      p_status: subscription.status,
      p_current_period_end: subscription.currentPeriodEnd,
      p_cancel_at_period_end: subscription.cancelAtPeriodEnd,
    });

    if (error) throw error;
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Unable to persist Bachs subscription event:', error);
    return NextResponse.json(
      { error: 'Subscription event could not be processed.' },
      { status: 500 }
    );
  }
}
