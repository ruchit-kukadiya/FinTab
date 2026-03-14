import { Sparkles } from 'lucide-react';

export function AIInsightCard({ insight }: { insight: string }) {
  return (
    <section className="fintech-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 text-primary">
          <Sparkles className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-base font-semibold">AI Suggestions</h2>
          <p className="text-sm text-muted-foreground">Personalized recommendation</p>
        </div>
      </div>
      <p className="rounded-lg border border-border/70 bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">
        {insight}
      </p>
    </section>
  );
}
