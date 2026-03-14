'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronLeft, ChevronRight, Eye, EyeOff, LoaderCircle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { getPanProfile, isValidPan, normalizePan } from '@/lib/pan-profiles';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const steps = ['Account', 'Identity', 'Financial', 'Finish'] as const;

function inferIncomeFromRange(range: string) {
  if (range.includes('30k')) return 40000;
  if (range.includes('1L - ₹2L')) return 140000;
  if (range.includes('2L+')) return 220000;
  return 85000;
}

export function SignupForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [pan, setPan] = useState('');
  const [legalName, setLegalName] = useState('');

  const [incomeRange, setIncomeRange] = useState('₹50k - ₹1L');
  const [savings, setSavings] = useState('180000');
  const [goal, setGoal] = useState('Build emergency fund and investment discipline');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const normalizedPan = normalizePan(pan);
  const panValid = isValidPan(normalizedPan);
  const panProfile = useMemo(() => getPanProfile(normalizedPan), [normalizedPan]);

  // PAN simulation drives default credit and risk baselines for the onboarding flow.
  const verificationText = panProfile
    ? 'Verified against internal sandbox PAN profile.'
    : panValid
      ? 'PAN format is valid. Verification will remain pending in simulation.'
      : 'Enter PAN in format ABCDE1234F.';

  const canGoNext = useMemo(() => {
    if (step === 0) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && password.length >= 8 && name.trim().length >= 2;
    }
    if (step === 1) {
      return panValid && legalName.trim().length >= 2;
    }
    if (step === 2) {
      return incomeRange.length > 0 && Number(savings) > 0 && goal.trim().length >= 4;
    }
    return true;
  }, [step, email, password, name, panValid, legalName, incomeRange, savings, goal]);

  const goNext = () => {
    if (!canGoNext) {
      setErrorMessage('Please complete required fields before continuing.');
      return;
    }
    setErrorMessage(null);
    setStep((prev) => Math.min(3, prev + 1));
  };

  const goPrev = () => {
    setErrorMessage(null);
    setStep((prev) => Math.max(0, prev - 1));
  };

  const submit = async () => {
    // Complete account creation and write profile/identity/credit baseline in one transaction-like flow.
    if (!canGoNext) {
      setErrorMessage('Please complete all required fields.');
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
        },
      },
    });

    if (error) {
      setLoading(false);
      setErrorMessage(error.message);
      toast.error('Signup failed');
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      toast.success('Account created. Please login to continue.');
      router.replace('/login');
      return;
    }

    const profile = panProfile;
    const income = profile?.monthlyIncome ?? inferIncomeFromRange(incomeRange);
    const savingsValue = Number(savings);
    const monthlyExpense = Math.max(0, Math.round(income * (1 - (profile?.savingsRatio ?? 24) / 100)));
    const creditScore = profile?.creditScore ?? 650;
    const risk = profile?.risk ?? 'medium';

    const profileResult = await supabase.from('profiles').upsert(
      {
        user_id: user.id,
        full_name: legalName || name,
        income_range: incomeRange,
        financial_goal: goal,
        risk_level: risk,
      },
      { onConflict: 'user_id' },
    );

    const accountResult = await supabase.from('financial_accounts').upsert(
      {
        user_id: user.id,
        monthly_income: income,
        monthly_expense: monthlyExpense,
        savings: savingsValue,
        credit_score: creditScore,
      },
      { onConflict: 'user_id' },
    );

    const creditResult = await supabase.from('credit_profiles').upsert(
      {
        user_id: user.id,
        score: creditScore,
        payment_history: profile?.paymentHistory ?? 82,
        credit_utilization: profile?.utilization ?? 34,
        risk_category: risk,
      },
      { onConflict: 'user_id' },
    );

    await supabase.from('identity_documents').delete().eq('user_id', user.id).eq('document_type', 'pan');

    const identityResult = await supabase.from('identity_documents').insert({
      user_id: user.id,
      document_type: 'pan',
      file_url: `pan://${normalizedPan}`,
      verification_status: profile ? 'verified' : 'pending',
    });

    setLoading(false);

    if (profileResult.error || accountResult.error || creditResult.error || identityResult.error) {
      setErrorMessage(
        profileResult.error?.message ||
          accountResult.error?.message ||
          creditResult.error?.message ||
          identityResult.error?.message ||
          'Unable to complete setup',
      );
      toast.error('Could not finish setup');
      return;
    }

    toast.success('Signup complete');
    router.replace('/dashboard');
  };

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <p>Step {step + 1} of {steps.length}</p>
          <p>{steps[step]}</p>
        </div>
        <div className="h-2 w-full rounded-full bg-muted">
          <div className="h-2 rounded-full bg-primary transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
      </div>

      {step === 0 ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-2 text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="legalName">Full legal name</Label>
            <Input id="legalName" value={legalName} onChange={(e) => setLegalName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="pan">PAN number</Label>
            <Input
              id="pan"
              placeholder="ABCDE1234F"
              value={normalizedPan}
              onChange={(e) => setPan(e.target.value.toUpperCase())}
              required
            />
          </div>

          <div className="rounded-lg border border-border/80 bg-muted/30 p-3">
            <p className="text-sm font-medium">PAN verification</p>
            <p className="mt-1 text-xs text-muted-foreground">{verificationText}</p>
            {panProfile ? (
              <div className="mt-2 grid gap-2 text-xs sm:grid-cols-2">
                <p>Credit score: <span className="font-semibold">{panProfile.creditScore}</span></p>
                <p>Risk: <span className="font-semibold capitalize">{panProfile.risk}</span></p>
                <p>Savings ratio: <span className="font-semibold">{panProfile.savingsRatio}%</span></p>
                <p>Debt ratio: <span className="font-semibold">{panProfile.debtRatio}%</span></p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="incomeRange">Income range</Label>
            <select
              id="incomeRange"
              className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={incomeRange}
              onChange={(e) => setIncomeRange(e.target.value)}
            >
              <option>₹30k - ₹50k</option>
              <option>₹50k - ₹1L</option>
              <option>₹1L - ₹2L</option>
              <option>₹2L+</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="savings">Current savings (INR)</Label>
            <Input id="savings" type="number" value={savings} onChange={(e) => setSavings(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="goal">Primary goal</Label>
            <Input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} required />
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="space-y-3 rounded-lg border border-border/80 bg-muted/20 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-success">
            <CheckCircle2 className="h-4 w-4" /> Ready to finish
          </p>
          <p className="text-sm text-muted-foreground">Your account, identity simulation, and baseline financial profile will be created.</p>
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            <p><span className="text-muted-foreground">Email:</span> {email}</p>
            <p><span className="text-muted-foreground">PAN:</span> {normalizedPan}</p>
            <p><span className="text-muted-foreground">Risk:</span> {panProfile?.risk ?? 'medium'}</p>
            <p><span className="text-muted-foreground">Credit:</span> {panProfile?.creditScore ?? 650}</p>
          </div>
          <p className="inline-flex items-center gap-1 rounded-full border border-success/25 bg-success/10 px-2.5 py-1 text-xs text-success">
            <ShieldCheck className="h-3.5 w-3.5" /> {panProfile ? 'PAN verified' : 'PAN pending verification'}
          </p>
        </div>
      ) : null}

      {errorMessage ? (
        <p className="rounded-md border border-error/20 bg-error/10 px-3 py-2 text-sm text-error" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" onClick={goPrev} disabled={step === 0 || loading}>
          <ChevronLeft className="mr-1 h-4 w-4" /> Back
        </Button>

        {step < 3 ? (
          <Button type="button" onClick={goNext} disabled={!canGoNext || loading}>
            Next <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        ) : (
          <Button type="button" onClick={submit} disabled={loading}>
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <LoaderCircle className="h-4 w-4 animate-spin" /> Finishing setup...
              </span>
            ) : (
              'Finish signup'
            )}
          </Button>
        )}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link className="font-semibold text-primary hover:underline" href="/login">
          Login
        </Link>
      </p>
    </div>
  );
}


