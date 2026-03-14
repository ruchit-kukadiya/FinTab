import { SpendingBreakdownChart } from '@/components/charts/spending-breakdown-chart';
import { SavingsGrowthChart } from '@/components/charts/savings-growth-chart';
import { AIInsightCard } from '@/features/dashboard/ai-insight-card';
import { FeatureExplanationCards } from '@/features/dashboard/feature-explanation-cards';
import { FinancialHealthMeter } from '@/features/dashboard/financial-health-meter';
import { MetricCards } from '@/features/dashboard/metric-cards';
import { RecentAlerts } from '@/features/dashboard/recent-alerts';
import { RiskIntelligenceCard } from '@/features/dashboard/risk-intelligence-card';
import { getCurrentUser } from '@/lib/auth';
import { AlertRepository } from '@/services/repositories/alert-repository';
import { FinancialAccountRepository } from '@/services/repositories/financial-account-repository';
import { GoalRepository } from '@/services/repositories/goal-repository';
import { getRiskScore, getUnifiedFinancialHealthScore } from '@/utils';

export default async function DashboardPage() {
  const { user, supabase } = await getCurrentUser();

  const financialRepo = new FinancialAccountRepository(supabase);
  const alertRepo = new AlertRepository(supabase);
  const goalRepo = new GoalRepository(supabase);

  const [accountRes, alertsRes, goalsRes] = await Promise.all([
    financialRepo.getByUserId(user.id),
    alertRepo.listByUserId(user.id),
    goalRepo.listByUserId(user.id),
  ]);

  const account =
    accountRes.data ??
    ({ monthly_income: 0, monthly_expense: 0, savings: 0, credit_score: 300 } as const);

  const goals = goalsRes.data ?? [];
  const alerts = alertsRes.data ?? [];

  const savingsRatio = account.monthly_income > 0 ? account.savings / account.monthly_income : 0;
  const expenseRatio = account.monthly_income > 0 ? account.monthly_expense / account.monthly_income : 0;

  const goalsCompletion =
    goals.length > 0
      ? goals.reduce((acc, goal) => acc + Math.min(1, goal.current_amount / Math.max(goal.target_amount, 1)), 0) /
        goals.length
      : 0.45;

  const overdueGoals = goals.filter((goal) => new Date(goal.deadline).getTime() < Date.now() && goal.current_amount < goal.target_amount).length;

  const riskScore = getRiskScore({
    creditScore: account.credit_score,
    savingsRatio,
    expenseRatio,
    alertsCount: alerts.length,
    overdueGoals,
  });

  const healthScore = getUnifiedFinancialHealthScore({
    creditScore: account.credit_score,
    riskScore,
    savingsRatio,
    goalsCompletion,
  });

  const spendingData = [
    { name: 'Needs', value: Math.round(account.monthly_expense * 0.55) },
    { name: 'Wants', value: Math.round(account.monthly_expense * 0.3) },
    { name: 'Investments', value: Math.round(account.monthly_expense * 0.1) },
    { name: 'Debt', value: Math.round(account.monthly_expense * 0.05) },
  ];

  const savingsGrowthData = [
    { month: 'Jan', value: Math.round(account.savings * 0.55) },
    { month: 'Feb', value: Math.round(account.savings * 0.62) },
    { month: 'Mar', value: Math.round(account.savings * 0.7) },
    { month: 'Apr', value: Math.round(account.savings * 0.78) },
    { month: 'May', value: Math.round(account.savings * 0.89) },
    { month: 'Jun', value: account.savings },
  ];

  const riskFactors: Array<{ label: string; value: string; impact: 'high' | 'medium' | 'low' }> = [
    { label: 'Credit posture', value: `${account.credit_score}`, impact: account.credit_score < 680 ? 'high' : account.credit_score < 740 ? 'medium' : 'low' },
    { label: 'Expense pressure', value: `${Math.round(expenseRatio * 100)}%`, impact: expenseRatio > 0.75 ? 'high' : expenseRatio > 0.6 ? 'medium' : 'low' },
    { label: 'Alerts load', value: `${alerts.length} active`, impact: alerts.length > 5 ? 'high' : alerts.length > 2 ? 'medium' : 'low' },
    { label: 'Goal slippage', value: `${overdueGoals} overdue`, impact: overdueGoals > 1 ? 'high' : overdueGoals === 1 ? 'medium' : 'low' },
  ];

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Financial Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Unified infrastructure view across credit, risk intelligence, savings behavior, and goals.
        </p>
      </section>

      <FeatureExplanationCards />

      <MetricCards
        creditScore={account.credit_score}
        monthlyIncome={account.monthly_income}
        monthlyExpense={account.monthly_expense}
        savings={account.savings}
        healthScore={healthScore}
      />

      <RiskIntelligenceCard riskScore={riskScore} factors={riskFactors} />

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="fintech-card p-6 lg:col-span-7">
          <h2 className="text-base font-semibold">Spending Breakdown</h2>
          <p className="text-sm text-muted-foreground">Needs, wants, investment, and debt distribution.</p>
          <div className="mt-4">
            <SpendingBreakdownChart data={spendingData} />
          </div>
        </section>

        <section className="fintech-card p-6 lg:col-span-5">
          <h2 className="text-base font-semibold">Savings Growth</h2>
          <p className="text-sm text-muted-foreground">Monthly growth trajectory and current savings health.</p>
          <div className="mt-4">
            <SavingsGrowthChart data={savingsGrowthData} />
          </div>
        </section>

        <div className="lg:col-span-4">
          <FinancialHealthMeter score={healthScore} />
        </div>

        <div className="lg:col-span-4">
          <AIInsightCard insight="Risk model suggests tightening discretionary spending by 6-8%, keeping utilization below 30%, and accelerating the nearest goal deadline to improve aggregate financial health score." />
        </div>

        <div className="lg:col-span-4">
          <RecentAlerts alerts={alerts} />
        </div>
      </div>
    </div>
  );
}

