import { createSupabaseAdminClient } from './supabase/admin';
import { hasActiveSubscription, PlanId } from './plans';

export async function getPlanForUser(userId: string | null): Promise<PlanId> {
  if (!userId) return 'free';

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return hasActiveSubscription(data?.status) ? 'pro' : 'free';
}
