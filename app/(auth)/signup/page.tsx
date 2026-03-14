import { ShieldCheck } from 'lucide-react';
import { AppLogo } from '@/components/shared/app-logo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SignupForm } from '@/features/auth/signup-form';

export default function SignupPage() {
  return (
    <div className="grid min-h-screen bg-gradient-to-br from-background via-background to-muted/70 lg:grid-cols-2">
      <div className="hidden border-r border-border/70 bg-card/40 p-10 lg:flex lg:flex-col lg:justify-between">
          <AppLogo href="/" />
        <div>
          <p className="mt-8 inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            <ShieldCheck className="h-3.5 w-3.5" /> Guided onboarding
          </p>
          <h1 className="mt-6 max-w-md font-display text-4xl font-semibold leading-tight">
            Account, identity, and financial setup in one guided flow.
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Complete 4 steps to verify PAN simulation and auto-populate your credit baseline.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Signup now moves directly into product-ready setup.</p>
      </div>

      <div className="grid place-items-center p-4 md:p-8">
        <div className="w-full max-w-md space-y-4">
          <div className="lg:hidden">
            <AppLogo href="/" />
          </div>
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Create account</CardTitle>
              <CardDescription>Start your financial health journey.</CardDescription>
            </CardHeader>
            <CardContent>
              <SignupForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
