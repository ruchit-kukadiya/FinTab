import { SettingsForm } from '@/features/dashboard/settings-form';
import { getCurrentUser } from '@/lib/auth';

export default async function SettingsPage() {
  const { user, supabase } = await getCurrentUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, income_range, financial_goal, risk_level')
    .eq('user_id', user.id)
    .maybeSingle();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-muted-foreground">Update profile preferences, provider keys, and infrastructure controls.</p>
      </div>
      <SettingsForm
        userId={user.id}
        initialProfile={{
          full_name: profile?.full_name ?? '',
          income_range: profile?.income_range ?? '',
          financial_goal: profile?.financial_goal ?? '',
          risk_level: profile?.risk_level ?? 'medium',
        }}
      />
    </div>
  );
}
