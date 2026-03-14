import type { AppSupabaseClient } from '@/types/database';

export class CreditProfileRepository {
  constructor(private readonly supabase: AppSupabaseClient) {}

  async getByUserId(userId: string) {
    return this.supabase.from('credit_profiles').select('*').eq('user_id', userId).maybeSingle();
  }

  async upsert(payload: {
    user_id: string;
    score: number;
    payment_history: number;
    credit_utilization: number;
    risk_category: string;
  }) {
    return this.supabase.from('credit_profiles').upsert(payload, { onConflict: 'user_id' });
  }
}
