'use client';

import { useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiKeySettings } from './api-key-settings';

export function SettingsForm({
  userId,
  initialProfile,
}: {
  userId: string;
  initialProfile: {
    full_name: string | null;
    income_range: string | null;
    financial_goal: string | null;
    risk_level: 'low' | 'medium' | 'high' | null;
  };
}) {
  const [loading, setLoading] = useState(false);

  const save = async (formData: FormData) => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      toast.error('Session expired');
      return;
    }

    const { error } = await supabase.from('profiles').upsert(
      {
        user_id: user.id,
        full_name: formData.get('fullName') as string,
        income_range: formData.get('incomeRange') as string,
        financial_goal: formData.get('financialGoal') as string,
        risk_level: formData.get('riskLevel') as 'low' | 'medium' | 'high',
      },
      { onConflict: 'user_id' },
    );

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success('Settings saved');
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile Settings</CardTitle>
          <CardDescription>Manage profile and risk preferences.</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={save} className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="fullName">Full name</Label>
              <Input id="fullName" name="fullName" defaultValue={initialProfile.full_name ?? ''} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="incomeRange">Income range</Label>
              <Input id="incomeRange" name="incomeRange" defaultValue={initialProfile.income_range ?? ''} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="riskLevel">Risk level</Label>
              <select
                id="riskLevel"
                name="riskLevel"
                defaultValue={initialProfile.risk_level ?? 'medium'}
                className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="financialGoal">Financial goal</Label>
              <Input id="financialGoal" name="financialGoal" defaultValue={initialProfile.financial_goal ?? ''} required />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <LoaderCircle className="h-4 w-4 animate-spin" /> Saving...
                  </span>
                ) : (
                  'Save Settings'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ApiKeySettings userId={userId} />
    </div>
  );
}
