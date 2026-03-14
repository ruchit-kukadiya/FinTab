import { AlertsFeed } from '@/features/alerts/alerts-feed';
import { getCurrentUser } from '@/lib/auth';
import { AlertRepository } from '@/services/repositories/alert-repository';

export default async function AlertsPage() {
  const { user, supabase } = await getCurrentUser();
  const repo = new AlertRepository(supabase);
  const { data } = await repo.listByUserId(user.id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Financial Alerts</h1>
        <p className="text-sm text-muted-foreground">Realtime financial awareness and risk notifications.</p>
      </div>
      <AlertsFeed userId={user.id} initialAlerts={data ?? []} />
    </div>
  );
}
