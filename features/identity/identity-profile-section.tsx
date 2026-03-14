'use client';

import { useState } from 'react';
import { LoaderCircle, Save, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { getPanProfile, isValidPan, normalizePan } from '@/lib/pan-profiles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function IdentityProfileSection({
  userId,
  initialFullName,
  initialPan,
  initialStatus,
  initialDate,
}: {
  userId: string;
  initialFullName: string;
  initialPan: string;
  initialStatus: 'verified' | 'pending' | 'rejected';
  initialDate: string | null;
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [pan, setPan] = useState(initialPan);
  const [status, setStatus] = useState(initialStatus);
  const [date, setDate] = useState(initialDate);
  const [loading, setLoading] = useState(false);

  const saveIdentity = async () => {
    const normalizedPan = normalizePan(pan);
    if (!isValidPan(normalizedPan)) {
      toast.error('Enter a valid PAN format (ABCDE1234F).');
      return;
    }

    setLoading(true);
    const profile = getPanProfile(normalizedPan);
    const supabase = createClient();

    const profileResult = await supabase.from('profiles').upsert(
      {
        user_id: userId,
        full_name: fullName,
        risk_level: profile?.risk ?? 'medium',
      },
      { onConflict: 'user_id' },
    );

    await supabase.from('identity_documents').delete().eq('user_id', userId).eq('document_type', 'pan');
    const verificationStatus = profile ? 'verified' : 'pending';

    const identityResult = await supabase.from('identity_documents').insert({
      user_id: userId,
      document_type: 'pan',
      file_url: `pan://${normalizedPan}`,
      verification_status: verificationStatus,
    });

    if (profile) {
      await supabase.from('credit_profiles').upsert(
        {
          user_id: userId,
          score: profile.creditScore,
          payment_history: profile.paymentHistory,
          credit_utilization: profile.utilization,
          risk_category: profile.risk,
        },
        { onConflict: 'user_id' },
      );

      await supabase.from('financial_accounts').upsert(
        {
          user_id: userId,
          monthly_income: profile.monthlyIncome,
          monthly_expense: Math.round(profile.monthlyIncome * (1 - profile.savingsRatio / 100)),
          credit_score: profile.creditScore,
        },
        { onConflict: 'user_id' },
      );
    }

    setLoading(false);

    if (profileResult.error || identityResult.error) {
      toast.error(profileResult.error?.message || identityResult.error?.message || 'Failed to update identity');
      return;
    }

    setStatus(verificationStatus);
    setDate(new Date().toISOString());
    toast.success('Identity updated');
  };

  return (
    <div className="fintech-card p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">Identity Profile</h2>
          <p className="text-sm text-muted-foreground">PAN-based verification profile and admin simulation controls.</p>
        </div>
        <Badge variant={status === 'verified' ? 'success' : status === 'rejected' ? 'danger' : 'warning'}>
          {status}
        </Badge>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="identity-name">Full legal name</Label>
          <Input id="identity-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="identity-pan">PAN number</Label>
          <Input
            id="identity-pan"
            value={pan}
            onChange={(e) => setPan(e.target.value.toUpperCase())}
            placeholder="ABCDE1234F"
          />
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-border/80 bg-muted/20 p-3 text-sm">
        <p className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Verification date: {date ? new Date(date).toLocaleString('en-IN') : 'Not verified'}</p>
      </div>

      <div className="mt-4">
        <Button type="button" onClick={saveIdentity} disabled={loading}>
          {loading ? (
            <span className="inline-flex items-center gap-2"><LoaderCircle className="h-4 w-4 animate-spin" /> Saving...</span>
          ) : (
            <span className="inline-flex items-center gap-2"><Save className="h-4 w-4" /> Save identity</span>
          )}
        </Button>
      </div>
    </div>
  );
}
