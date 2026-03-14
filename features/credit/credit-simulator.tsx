'use client';

import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function CreditSimulator({ baseScore }: { baseScore: number }) {
  const [paymentHistory, setPaymentHistory] = useState(88);
  const [utilization, setUtilization] = useState(42);
  const [savingsRatio, setSavingsRatio] = useState(25);
  const [debtRatio, setDebtRatio] = useState(30);

  const score = useMemo(() => {
    const computed =
      300 +
      5.5 * paymentHistory +
      1.7 * (100 - utilization) +
      1.2 * savingsRatio +
      1.6 * (100 - debtRatio);
    return Math.max(300, Math.min(850, Math.round(computed)));
  }, [paymentHistory, utilization, savingsRatio, debtRatio]);

  const risk = score >= 760 ? 'Low' : score >= 670 ? 'Medium' : 'High';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Credit Score Simulator</CardTitle>
        <CardDescription>Model how behavior changes score and risk.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="paymentHistory">Payment History (%)</Label>
            <Input
              id="paymentHistory"
              type="number"
              value={paymentHistory}
              onChange={(e) => setPaymentHistory(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="utilization">Credit Utilization (%)</Label>
            <Input
              id="utilization"
              type="number"
              value={utilization}
              onChange={(e) => setUtilization(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="savingsRatio">Savings Ratio (%)</Label>
            <Input
              id="savingsRatio"
              type="number"
              value={savingsRatio}
              onChange={(e) => setSavingsRatio(Number(e.target.value))}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="debtRatio">Debt Ratio (%)</Label>
            <Input
              id="debtRatio"
              type="number"
              value={debtRatio}
              onChange={(e) => setDebtRatio(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="rounded-lg border border-border bg-muted/20 p-4">
          <p className="text-sm text-muted-foreground">Projected Score</p>
          <p className="text-3xl font-bold">{score}</p>
          <p className="text-sm text-muted-foreground">Base: {baseScore} | Risk level: {risk}</p>
        </div>

        <div className="rounded-lg border border-border p-4">
          <p className="text-sm font-medium">Improvement Tips</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
            <li>Keep utilization below 30%.</li>
            <li>Automate repayments to avoid missed payments.</li>
            <li>Build emergency savings for stability.</li>
          </ul>
        </div>

        <Button type="button">Save Scenario</Button>
      </CardContent>
    </Card>
  );
}
