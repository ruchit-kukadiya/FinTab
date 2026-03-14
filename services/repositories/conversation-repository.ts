import type { AppSupabaseClient } from '@/types/database';

export class ConversationRepository {
  constructor(private readonly supabase: AppSupabaseClient) {}

  async listByUserId(userId: string, limit = 20) {
    return this.supabase
      .from('ai_conversations')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);
  }

  async create(payload: { user_id: string; question: string; response: string }) {
    return this.supabase.from('ai_conversations').insert(payload);
  }
}
