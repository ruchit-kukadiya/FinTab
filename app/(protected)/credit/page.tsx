import { CreditHealthOverview } from '@/features/credit/credit-health-overview';
import { getCurrentUser } from '@/lib/auth';
import { getPanProfile } from '@/lib/pan-profiles';
import { CreditProfileRepository } from '@/services/repositories/credit-profile-repository';
import { FinancialAccountRepository } from '@/services/repositories/financial-account-repository';

export default async function CreditPage() {
  const { user, supabase } = await getCurrentUser();
  const creditRepo = new CreditProfileRepository(supabase);
  const accountRepo = new FinancialAccountRepository(supabase);

  const [{ data: credit }, { data: account }, { data: identity }] = await Promise.all([
    creditRepo.getByUserId(user.id),
    accountRepo.getByUserId(user.id),
    supabase
      .from('identity_documents')
      .select('file_url')
      .eq('user_id', user.id)
      .eq('document_type', 'pan')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const pan = identity?.file_url?.startsWith('pan://') ? identity.file_url.replace('pan://', '') : '';
  const panProfile = pan ? getPanProfile(pan) : null;

  const score = credit?.score ?? panProfile?.creditScore ?? account?.credit_score ?? 650;
  const risk = (credit?.risk_category as 'low' | 'medium' | 'high' | undefined) ?? panProfile?.risk ?? 'medium';
  const paymentHistory = credit?.payment_history ?? panProfile?.paymentHistory ?? 84;
  const utilization = credit?.credit_utilization ?? panProfile?.utilization ?? 34;
  const savingsRatio = panProfile?.savingsRatio ?? Math.round(((account?.savings ?? 0) / Math.max(account?.monthly_income ?? 1, 1)) * 100);
  const debtRatio = panProfile?.debtRatio ?? Math.min(100, Math.round(((account?.monthly_expense ?? 0) / Math.max(account?.monthly_income ?? 1, 1)) * 100));

  return (
    <CreditHealthOverview
      score={score}
      risk={risk}
      paymentHistory={paymentHistory}
      utilization={utilization}
      savingsRatio={savingsRatio}
      debtRatio={debtRatio}
      lastUpdated={credit?.updated_at ?? new Date().toISOString()}
    />
  );
}
