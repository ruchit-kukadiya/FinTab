export function FinancialHealthMeter({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));

  return (
    <div className="fintech-card p-6">
      <p className="text-sm font-medium text-muted-foreground">Financial Health Meter</p>
      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-gradient-to-r from-warning via-primary to-success transition-all duration-500"
          style={{ width: `${clamped}%` }}
          role="progressbar"
          aria-valuenow={clamped}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Financial health score"
        />
      </div>
      <div className="mt-3 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Needs improvement</p>
        <p className="text-2xl font-semibold">{clamped}/100</p>
      </div>
    </div>
  );
}
