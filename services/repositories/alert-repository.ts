import type { AppSupabaseClient } from '@/types/database';

export class AlertRepository {
  constructor(private readonly supabase: AppSupabaseClient) {}

  async listByUserId(userId: string) {
    return this.supabase.from('alerts').select('*').eq('user_id', userId).order('created_at', { ascending: false });
  }

  async create(payload: {
    user_id: string;
    type: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
  }) {
    return this.supabase.from('alerts').insert(payload);
  }

  async markRead(alertId: string, userId: string) {
    return this.supabase.from('alerts').update({ read: true }).eq('id', alertId).eq('user_id', userId);
  }
}
