import type { AppSupabaseClient } from '@/types/database';

export class GoalRepository {
  constructor(private readonly supabase: AppSupabaseClient) {}

  async listByUserId(userId: string) {
    return this.supabase.from('goals').select('*').eq('user_id', userId).order('deadline', { ascending: true });
  }

  async create(payload: {
    user_id: string;
    goal_type: string;
    target_amount: number;
    current_amount: number;
    deadline: string;
  }) {
    return this.supabase.from('goals').insert(payload).select('*').single();
  }

  async update(
    goalId: string,
    userId: string,
    payload: { goal_type?: string; current_amount?: number; target_amount?: number; deadline?: string },
  ) {
    return this.supabase.from('goals').update(payload).eq('id', goalId).eq('user_id', userId).select('*').single();
  }

  async delete(goalId: string, userId: string) {
    return this.supabase.from('goals').delete().eq('id', goalId).eq('user_id', userId);
  }
}
