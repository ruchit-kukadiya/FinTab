import { Badge } from '@/components/ui/badge';

export function RecentAlerts({
  alerts,
}: {
  alerts: Array<{ id: string; message: string; severity: 'low' | 'medium' | 'high'; created_at: string }>;
}) {
  return (
    <section className="fintech-card p-6">
      <div className="mb-4">
        <h2 className="text-base font-semibold">Recent Alerts Timeline</h2>
        <p className="text-sm text-muted-foreground">Financial risk and budget notifications</p>
      </div>

      {alerts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-6 text-center">
          <p className="text-sm font-medium">No alerts right now</p>
          <p className="mt-1 text-xs text-muted-foreground">Your financial activity is currently stable.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {alerts.slice(0, 5).map((alert) => (
            <div key={alert.id} className="rounded-lg border border-border/80 bg-muted/20 p-3">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium">{alert.message}</p>
                <Badge
                  variant={alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'success'}
                >
                  {alert.severity}
                </Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(alert.created_at).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
