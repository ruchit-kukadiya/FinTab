import type { AppSupabaseClient } from '@/types/database';

export class IdentityRepository {
  constructor(private readonly supabase: AppSupabaseClient) {}

  async listByUserId(userId: string) {
    return this.supabase
      .from('identity_documents')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  }

  async create(payload: {
    user_id: string;
    document_type: 'pan' | 'aadhaar' | 'selfie';
    file_url: string;
    verification_status: 'pending' | 'verified' | 'rejected';
  }) {
    return this.supabase.from('identity_documents').insert(payload);
  }
}
