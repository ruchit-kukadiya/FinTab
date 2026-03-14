'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { onboardingSchema } from '@/lib/validations/schemas';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function OnboardingForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const submit = async (formData: FormData) => {
    const parsed = onboardingSchema.safeParse({
      fullName: formData.get('fullName'),
      incomeRange: formData.get('incomeRange'),
      financialGoal: formData.get('financialGoal'),
      riskLevel: formData.get('riskLevel'),
      monthlyIncome: formData.get('monthlyIncome'),
      monthlyExpense: formData.get('monthlyExpense'),
      savings: formData.get('savings'),
      creditScore: formData.get('creditScore'),
    });

    if (!parsed.success) {
      toast.error('Please complete all fields with valid values.');
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      toast.error('Session expired. Please login again.');
      setLoading(false);
      return;
    }

    const payload = parsed.data;

    const profileResult = await supabase.from('profiles').upsert(
      {
        user_id: user.id,
        full_name: payload.fullName,
        income_range: payload.incomeRange,
        financial_goal: payload.financialGoal,
        risk_level: payload.riskLevel,
      },
      { onConflict: 'user_id' },
    );

    const accountResult = await supabase.from('financial_accounts').upsert(
      {
        user_id: user.id,
        monthly_income: payload.monthlyIncome,
        monthly_expense: payload.monthlyExpense,
        savings: payload.savings,
        credit_score: payload.creditScore,
      },
      { onConflict: 'user_id' },
    );

    const riskCategory = payload.creditScore >= 760 ? 'low' : payload.creditScore >= 670 ? 'medium' : 'high';

    const creditResult = await supabase.from('credit_profiles').upsert(
      {
        user_id: user.id,
        score: payload.creditScore,
        payment_history: 90,
        credit_utilization: 35,
        risk_category: riskCategory,
      },
      { onConflict: 'user_id' },
    );

    setLoading(false);

    if (profileResult.error || accountResult.error || creditResult.error) {
      toast.error(
        profileResult.error?.message ||
          accountResult.error?.message ||
          creditResult.error?.message ||
          'Failed to save onboarding details',
      );
      return;
    }

    toast.success('Onboarding completed');
    router.push('/dashboard');
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile onboarding</CardTitle>
        <CardDescription>
          Connect your baseline profile to personalize AI advisor insights and financial health scoring.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={submit} className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" name="fullName" placeholder="Ruchit Kukadiya" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="incomeRange">Income range</Label>
            <select
              id="incomeRange"
              name="incomeRange"
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              defaultValue="₹50k - ₹1L"
            >
              <option>₹30k - ₹50k</option>
              <option>₹50k - ₹1L</option>
              <option>₹1L - ₹2L</option>
              <option>₹2L+</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="riskLevel">Risk level</Label>
            <select
              id="riskLevel"
              name="riskLevel"
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              defaultValue="medium"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="financialGoal">Primary financial goal</Label>
            <Input
              id="financialGoal"
              name="financialGoal"
              placeholder="Build a stronger emergency fund and reduce card utilization"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="monthlyIncome">Monthly income (INR)</Label>
            <Input id="monthlyIncome" name="monthlyIncome" type="number" defaultValue={85000} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="monthlyExpense">Monthly expense (INR)</Label>
            <Input id="monthlyExpense" name="monthlyExpense" type="number" defaultValue={52000} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="savings">Savings (INR)</Label>
            <Input id="savings" name="savings" type="number" defaultValue={180000} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="creditScore">Credit score</Label>
            <Input id="creditScore" name="creditScore" type="number" min={300} max={850} defaultValue={742} required />
          </div>

          <div className="md:col-span-2">
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Saving profile...
                </span>
              ) : (
                'Complete onboarding'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
