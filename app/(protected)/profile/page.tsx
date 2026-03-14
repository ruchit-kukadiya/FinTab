import { UserRound } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function ProfilePage() {
  const { user, supabase } = await getCurrentUser();
  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, income_range, financial_goal, risk_level')
    .eq('user_id', user.id)
    .maybeSingle();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Profile</h1>
        <p className="text-sm text-muted-foreground">Account and baseline financial profile details.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="h-4 w-4 text-primary" /> Account summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p><span className="text-muted-foreground">Email:</span> {user.email}</p>
          <p><span className="text-muted-foreground">Name:</span> {profile?.full_name ?? 'Not set'}</p>
          <p><span className="text-muted-foreground">Income range:</span> {profile?.income_range ?? 'Not set'}</p>
          <p><span className="text-muted-foreground">Risk level:</span> {profile?.risk_level ?? 'Not set'}</p>
          <p><span className="text-muted-foreground">Primary goal:</span> {profile?.financial_goal ?? 'Not set'}</p>
        </CardContent>
      </Card>
    </div>
  );
}
