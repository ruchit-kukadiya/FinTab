import type { AppSupabaseClient } from '@/types/database';

export class FinancialAccountRepository {
  constructor(private readonly supabase: AppSupabaseClient) {}

  async getByUserId(userId: string) {
    return this.supabase
      .from('financial_accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
  }

  async upsertAccount(payload: {
    user_id: string;
    monthly_income: number;
    monthly_expense: number;
    savings: number;
    credit_score: number;
  }) {
    return this.supabase.from('financial_accounts').upsert(payload, { onConflict: 'user_id' });
  }
}
