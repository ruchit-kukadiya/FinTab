import type { AppSupabaseClient } from '@/types/database';

export class ProfileRepository {
  constructor(private readonly supabase: AppSupabaseClient) {}

  async getByUserId(userId: string) {
    return this.supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle();
  }

  async upsertProfile(payload: {
    user_id: string;
    full_name: string;
    income_range: string;
    financial_goal: string;
    risk_level: 'low' | 'medium' | 'high';
  }) {
    return this.supabase.from('profiles').upsert(payload, { onConflict: 'user_id' });
  }
}
