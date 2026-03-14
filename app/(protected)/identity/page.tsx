import { IdentityProfileSection } from '@/features/identity/identity-profile-section';
import { getCurrentUser } from '@/lib/auth';

export default async function IdentityPage() {
  const { user, supabase } = await getCurrentUser();

  const [{ data: profile }, { data: panDoc }] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('user_id', user.id).maybeSingle(),
    supabase
      .from('identity_documents')
      .select('file_url, verification_status, created_at')
      .eq('user_id', user.id)
      .eq('document_type', 'pan')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const pan = panDoc?.file_url?.startsWith('pan://') ? panDoc.file_url.replace('pan://', '') : '';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Identity</h1>
        <p className="text-sm text-muted-foreground">Manage PAN verification details and profile identity data.</p>
      </div>

      <IdentityProfileSection
        userId={user.id}
        initialFullName={profile?.full_name ?? 'Ruchit Kukadiya'}
        initialPan={pan || 'ABCDE1234F'}
        initialStatus={panDoc?.verification_status ?? 'pending'}
        initialDate={panDoc?.created_at ?? null}
      />
    </div>
  );
}
