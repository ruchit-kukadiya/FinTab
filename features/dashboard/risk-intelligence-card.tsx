'use client';

import { AlertTriangle, ShieldAlert, TrendingDown, TrendingUp } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Badge } from '@/components/ui/badge';

export function RiskIntelligenceCard({
  riskScore,
  factors,
}: {
  riskScore: number;
  factors: Array<{ label: string; value: string; impact: 'high' | 'medium' | 'low' }>;
}) {
  const level = riskScore >= 70 ? 'High' : riskScore >= 40 ? 'Moderate' : 'Low';
  const tone = riskScore >= 70 ? 'danger' : riskScore >= 40 ? 'warning' : 'success';

  const trend = [
    { month: 'Jan', value: Math.min(100, riskScore + 8) },
    { month: 'Feb', value: Math.min(100, riskScore + 4) },
    { month: 'Mar', value: Math.min(100, riskScore + 2) },
    { month: 'Apr', value: riskScore },
    { month: 'May', value: Math.max(0, riskScore - 4) },
    { month: 'Jun', value: Math.max(0, riskScore - 2) },
  ];

  const predictiveAlerts = [
    riskScore > 65 ? 'Projected budget pressure in 30 days if spending trend persists.' : 'No immediate high-risk pressure projected for next cycle.',
    riskScore > 45 ? 'Credit volatility may increase if utilization rises above 35%.' : 'Credit profile projected stable with current utilization patterns.',
    'AI suggests weekly risk check-ins with savings transfer automation.',
  ];

  return (
    <section id="risk-intelligence" className="fintech-card p-6">
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h2 className="text-base font-semibold">Risk Intelligence</h2>
          <p className="text-sm text-muted-foreground">Predictive risk posture from credit, savings, goals, and alert behavior.</p>
        </div>
        <Badge variant={tone}>{level} risk</Badge>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-lg border border-border/70 bg-muted/20 p-4 lg:col-span-4">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Risk score</p>
          <p className="mt-2 text-4xl font-semibold">{riskScore}/100</p>
          <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
            {riskScore > 50 ? <TrendingUp className="h-3.5 w-3.5 text-warning" /> : <TrendingDown className="h-3.5 w-3.5 text-success" />}
            Updated with current financial activity.
          </p>
        </div>

        <div className="rounded-lg border border-border/70 bg-muted/20 p-4 lg:col-span-8">
          <p className="text-sm font-medium">Risk trend</p>
          <div className="mt-3 h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.75} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.25)" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip formatter={(value: number) => [`${value}/100`, 'Risk']} />
                <Area type="monotone" dataKey="value" stroke="#D97706" fill="url(#riskGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-border/70 p-4">
          <p className="text-sm font-medium">Risk factors</p>
          <div className="mt-3 space-y-2">
            {factors.map((factor) => (
              <div key={factor.label} className="flex items-center justify-between rounded-md border border-border/60 bg-muted/20 px-3 py-2">
                <p className="text-sm">{factor.label}</p>
                <Badge variant={factor.impact === 'high' ? 'danger' : factor.impact === 'medium' ? 'warning' : 'success'}>
                  {factor.value}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-border/70 p-4">
          <p className="text-sm font-medium">Predictive risk alerts</p>
          <div className="mt-3 space-y-2">
            {predictiveAlerts.map((item, index) => (
              <div key={index} className="flex gap-2 rounded-md border border-border/60 bg-muted/20 p-2.5 text-sm">
                {index === 0 ? <ShieldAlert className="mt-0.5 h-4 w-4 text-warning" /> : <AlertTriangle className="mt-0.5 h-4 w-4 text-primary" />}
                <p className="text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
