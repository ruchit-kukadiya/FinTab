import { OnboardingForm } from '@/features/onboarding/onboarding-form';

export default function OnboardingPage() {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-border/80 bg-card p-6 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-wide text-primary">Step 2 of 3</p>
        <h1 className="mt-2 text-2xl font-semibold">Set up your financial baseline</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          We use this data to personalize AI advisor tips, score projections, and alert relevance.
        </p>
      </div>
      <OnboardingForm />
    </div>
  );
}
