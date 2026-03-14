import { Sparkles } from 'lucide-react';
import { AppLogo } from '@/components/shared/app-logo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LoginForm } from '@/features/auth/login-form';

export default function LoginPage() {
  return (
    <div className="grid min-h-screen bg-gradient-to-br from-background via-background to-muted/70 lg:grid-cols-2">
      <div className="hidden border-r border-border/70 bg-card/40 p-10 lg:flex lg:flex-col lg:justify-between">
          <AppLogo href="/" />
        <div>
          <p className="mt-8 inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Fintech Infrastructure
          </p>
          <h1 className="mt-6 max-w-md font-display text-4xl font-semibold leading-tight">
            Welcome back to your financial command center.
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Track credit movement, receive realtime alerts, and act on AI recommendations in one workflow.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">Trusted by product teams building modern financial experiences.</p>
      </div>

      <div className="grid place-items-center p-4 md:p-8">
        <div className="w-full max-w-md space-y-4">
          <div className="lg:hidden">
            <AppLogo href="/" />
          </div>
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Sign in</CardTitle>
              <CardDescription>Access your financial wellness dashboard.</CardDescription>
            </CardHeader>
            <CardContent>
              <LoginForm />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
