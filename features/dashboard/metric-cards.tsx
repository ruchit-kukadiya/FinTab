import { ArrowDownRight, ArrowUpRight, HeartPulse } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/utils';

export function MetricCards(props: {
  creditScore: number;
  monthlyIncome: number;
  monthlyExpense: number;
  savings: number;
  healthScore: number;
}) {
  const savingsRate = Math.round((props.savings / Math.max(1, props.monthlyIncome)) * 100);
  const spendRate = Math.round((props.monthlyExpense / Math.max(1, props.monthlyIncome)) * 100);

  const cards = [
    {
      label: 'Credit Score',
      value: props.creditScore.toString(),
      hint: props.creditScore >= 740 ? 'Strong profile' : 'Can improve',
      tone: props.creditScore >= 740 ? 'success' : 'warning',
    },
    {
      label: 'Monthly Income',
      value: formatCurrency(props.monthlyIncome),
      hint: 'Current baseline',
      tone: 'default',
    },
    {
      label: 'Monthly Expenses',
      value: formatCurrency(props.monthlyExpense),
      hint: `${spendRate}% of income`,
      tone: spendRate > 70 ? 'warning' : 'success',
    },
    {
      label: 'Savings',
      value: formatCurrency(props.savings),
      hint: `${savingsRate}% monthly buffer`,
      tone: savingsRate >= 20 ? 'success' : 'warning',
    },
    {
      label: 'Financial Health',
      value: `${props.healthScore}/100`,
      hint: 'AI-derived score',
      tone: props.healthScore >= 70 ? 'success' : 'warning',
    },
  ] as const;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <article key={card.label} className="fintech-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">{card.label}</p>
            {card.label === 'Monthly Expenses' ? (
              <ArrowDownRight className="h-4 w-4 text-warning" aria-hidden="true" />
            ) : card.label === 'Savings' ? (
              <ArrowUpRight className="h-4 w-4 text-success" aria-hidden="true" />
            ) : (
              <HeartPulse className="h-4 w-4 text-primary" aria-hidden="true" />
            )}
          </div>
          <p className="mt-4 text-2xl font-semibold tracking-tight">{card.value}</p>
          <div className="mt-3">
            <Badge variant={card.tone === 'success' ? 'success' : card.tone === 'warning' ? 'warning' : 'default'}>
              {card.hint}
            </Badge>
          </div>
        </article>
      ))}
    </div>
  );
}
