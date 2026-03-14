'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BadgeCheck,
  BrainCircuit,
  CircleAlert,
  Landmark,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

type Bureau = 'cibil' | 'experian' | 'crif';

type HistoryPoint = {
  month: string;
  score: number;
  utilization: number;
  paymentHistory: number;
};

type TimelineEvent = {
  id: string;
  month: string;
  title: string;
  description: string;
  tone: 'success' | 'warning' | 'danger' | 'info';
  impact: string;
};

function getScoreTone(score: number) {
  if (score < 550) return { color: '#DC2626', zone: 'Needs urgent attention' };
  if (score < 700) return { color: '#D97706', zone: 'Fair and improving' };
  return { color: '#059669', zone: 'Strong credit health' };
}

function buildCreditHistory(score: number, utilization: number, paymentHistory: number): HistoryPoint[] {
  const points = [
    { month: 'Nov', score: score - 28, utilization: utilization + 7, paymentHistory: paymentHistory - 5 },
    { month: 'Dec', score: score - 24, utilization: utilization + 5, paymentHistory: paymentHistory - 4 },
    { month: 'Jan', score: score - 20, utilization: utilization + 4, paymentHistory: paymentHistory - 3 },
    { month: 'Feb', score: score - 16, utilization: utilization + 3, paymentHistory: paymentHistory - 3 },
    { month: 'Mar', score: score - 12, utilization: utilization + 2, paymentHistory: paymentHistory - 2 },
    { month: 'Apr', score: score - 8, utilization: utilization + 1, paymentHistory: paymentHistory - 1 },
    { month: 'May', score: score - 4, utilization, paymentHistory },
    { month: 'Jun', score, utilization: Math.max(8, utilization - 1), paymentHistory: Math.min(99, paymentHistory + 1) },
  ];

  return points.map((point) => ({
    ...point,
    score: Math.max(300, Math.min(900, Math.round(point.score))),
    utilization: Math.max(1, Math.min(99, Math.round(point.utilization))),
    paymentHistory: Math.max(60, Math.min(99, Math.round(point.paymentHistory))),
  }));
}

function buildTimelineEvents(score: number): TimelineEvent[] {
  return [
    {
      id: 'e1',
      month: 'Jan',
      title: 'Utilization Drop Detected',
      description: 'Credit utilization moved down by 6%, improving score momentum in prime-band models.',
      tone: 'success',
      impact: '+9 score momentum',
    },
    {
      id: 'e2',
      month: 'Feb',
      title: 'Spend Spike Alert',
      description: 'Discretionary expense growth increased revolving utilization pressure for one cycle.',
      tone: 'warning',
      impact: '-4 score drag',
    },
    {
      id: 'e3',
      month: 'Mar',
      title: 'Identity Confidence Stabilized',
      description: 'PAN verification confidence improved profile trust and reduced fraud-risk weighting.',
      tone: 'info',
      impact: 'Risk lowered',
    },
    {
      id: 'e4',
      month: 'Apr',
      title: 'Predicted Upside Window',
      description: score >= 700
        ? 'Model projects continued stability with potential for premium-rate qualification.'
        : 'Model projects +12 to +18 points if utilization stays under 30% for next two cycles.',
      tone: 'danger',
      impact: score >= 700 ? 'Maintain band' : 'Recovery opportunity',
    },
  ];
}

export function CreditHealthOverview({
  score,
  risk,
  paymentHistory,
  utilization,
  savingsRatio,
  debtRatio,
  lastUpdated,
}: {
  score: number;
  risk: string;
  paymentHistory: number;
  utilization: number;
  savingsRatio: number;
  debtRatio: number;
  lastUpdated: string;
}) {
  const [currentScore, setCurrentScore] = useState(score);
  const [currentRisk, setCurrentRisk] = useState(risk);
  const [currentPaymentHistory, setCurrentPaymentHistory] = useState(paymentHistory);
  const [currentUtilization, setCurrentUtilization] = useState(utilization);
  const [currentUpdatedAt, setCurrentUpdatedAt] = useState(lastUpdated);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [bureau, setBureau] = useState<Bureau>('cibil');
  const [refreshing, setRefreshing] = useState(false);

  const clampedScore = Math.max(300, Math.min(900, currentScore));
  const normalized = (clampedScore - 300) / 600;
  const progress = Math.max(0, Math.min(1, normalized));
  const tone = getScoreTone(clampedScore);

  const history = useMemo(
    () => buildCreditHistory(clampedScore, currentUtilization, currentPaymentHistory),
    [clampedScore, currentUtilization, currentPaymentHistory],
  );

  const timelineEvents = useMemo(() => buildTimelineEvents(clampedScore), [clampedScore]);
  const [activeHistoryIndex, setActiveHistoryIndex] = useState(history.length - 1);
  const [activeEventId, setActiveEventId] = useState(timelineEvents[0]?.id ?? '');

  useEffect(() => {
    setActiveHistoryIndex(history.length - 1);
  }, [history.length]);

  useEffect(() => {
    setActiveEventId(timelineEvents[0]?.id ?? '');
  }, [timelineEvents]);

  useEffect(() => {
    let frame = 0;
    const duration = 950;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - pct, 3);
      setAnimatedScore(Math.round(eased * clampedScore));
      if (pct < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [clampedScore]);

  const circumference = 2 * Math.PI * 116;
  const dashOffset = useMemo(() => circumference * (1 - progress), [circumference, progress]);

  const factors = [
    {
      label: 'Payment history',
      value: currentPaymentHistory,
      status: currentPaymentHistory >= 90 ? 'Excellent' : currentPaymentHistory >= 82 ? 'Good' : 'Improve',
      icon: BadgeCheck,
      tone: 'success',
      helper: 'On-time repayment consistency',
    },
    {
      label: 'Credit utilization',
      value: currentUtilization,
      status: currentUtilization <= 30 ? 'Optimal' : currentUtilization <= 45 ? 'Moderate' : 'Elevated',
      icon: CircleAlert,
      tone: currentUtilization <= 30 ? 'success' : currentUtilization <= 45 ? 'warning' : 'danger',
      helper: 'Lower is better for score growth',
    },
    {
      label: 'Savings strength',
      value: savingsRatio,
      status: savingsRatio >= 30 ? 'Strong' : savingsRatio >= 20 ? 'Balanced' : 'Thin',
      icon: Wallet,
      tone: savingsRatio >= 30 ? 'success' : 'warning',
      helper: 'Liquidity support against debt stress',
    },
    {
      label: 'Debt pressure',
      value: debtRatio,
      status: debtRatio <= 25 ? 'Low' : debtRatio <= 40 ? 'Watch' : 'High',
      icon: Landmark,
      tone: debtRatio <= 25 ? 'success' : debtRatio <= 40 ? 'warning' : 'danger',
      helper: 'Monthly debt to income pressure',
    },
  ] as const;

  const activePoint = history[Math.min(activeHistoryIndex, history.length - 1)] ?? history[history.length - 1];
  const activeEvent = timelineEvents.find((event) => event.id === activeEventId) ?? timelineEvents[0];

  const chartWidth = 680;
  const chartHeight = 240;
  const chartPadding = 20;
  const chartInnerWidth = chartWidth - chartPadding * 2;
  const chartInnerHeight = chartHeight - chartPadding * 2;

  const points = history.map((entry, index) => {
    const x = chartPadding + (index / Math.max(history.length - 1, 1)) * chartInnerWidth;
    const y = chartPadding + ((900 - entry.score) / 600) * chartInnerHeight;
    return { ...entry, x, y };
  });

  const linePath = points
    .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1]?.x ?? chartWidth} ${chartHeight - chartPadding} L ${points[0]?.x ?? chartPadding} ${chartHeight - chartPadding} Z`;

  const refreshCredit = async () => {
    setRefreshing(true);
    const res = await fetch('/api/credit/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bureau }),
    });

    setRefreshing(false);

    if (!res.ok) {
      toast.error('Unable to refresh credit profile');
      return;
    }

    const data = await res.json();
    const profile = data.profile;

    setCurrentScore(profile.score ?? clampedScore);
    setCurrentRisk(profile.risk_category ?? currentRisk);
    setCurrentPaymentHistory(profile.payment_history ?? currentPaymentHistory);
    setCurrentUtilization(profile.credit_utilization ?? currentUtilization);
    setCurrentUpdatedAt(profile.updated_at ?? new Date().toISOString());
    toast.success(`Credit refreshed from ${String(data.bureau ?? bureau).toUpperCase()} simulation`);
  };

  return (
    <div className="space-y-6">
      <section className="fintech-card overflow-hidden p-0">
        <div className="bg-gradient-to-r from-primary/10 via-background to-success/10 p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Credit Intelligence</p>
              <h1 className="mt-2 text-2xl font-semibold md:text-3xl">Credit Infrastructure Command Center</h1>
              <p className="mt-1 text-sm text-muted-foreground">Realtime bureau simulation, interactive credit trends, and factor-level diagnostics.</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={currentRisk === 'low' ? 'success' : currentRisk === 'medium' ? 'warning' : 'danger'}>{currentRisk} risk</Badge>
              <select
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={bureau}
                onChange={(e) => setBureau(e.target.value as Bureau)}
                aria-label="Select bureau simulation"
              >
                <option value="cibil">CIBIL simulation</option>
                <option value="experian">Experian simulation</option>
                <option value="crif">CRIF simulation</option>
              </select>
              <Button type="button" variant="outline" onClick={refreshCredit} disabled={refreshing}>
                <RefreshCw className={cn('mr-1.5 h-4 w-4', refreshing && 'animate-spin')} /> Refresh credit
              </Button>
            </div>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Last updated: {new Date(currentUpdatedAt).toLocaleString('en-IN')}</p>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="fintech-card p-6 lg:col-span-5">
          <h2 className="text-base font-semibold">Credit Score Gauge</h2>
          <div className="mt-6 flex flex-col items-center justify-center gap-4">
            <div className="relative h-[280px] w-[280px]">
              <svg className="h-full w-full -rotate-90" viewBox="0 0 260 260" aria-label="Credit score gauge">
                <circle cx="130" cy="130" r="116" stroke="rgba(148,163,184,0.22)" strokeWidth="18" fill="none" />
                <motion.circle
                  cx="130"
                  cy="130"
                  r="116"
                  stroke={tone.color}
                  strokeWidth="18"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 1.1, ease: 'easeOut' }}
                />
              </svg>
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Credit score</p>
                  <p className="text-5xl font-semibold" style={{ color: tone.color }}>{animatedScore}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Range 300 - 900</p>
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">{tone.zone}</p>
          </div>
        </section>

        <section className="fintech-card p-6 lg:col-span-7">
          <h2 className="text-base font-semibold">Credit Factors</h2>
          <p className="mt-1 text-sm text-muted-foreground">Color-coded factor cards make risk hotspots instantly visible.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {factors.map((factor) => {
              const Icon = factor.icon;
              const toneClass =
                factor.tone === 'success'
                  ? 'border-success/30 bg-success/10'
                  : factor.tone === 'warning'
                    ? 'border-warning/30 bg-warning/10'
                    : factor.tone === 'danger'
                      ? 'border-error/30 bg-error/10'
                      : 'border-border/70 bg-muted/20';

              const valueSuffix = factor.label === 'Credit utilization' || factor.label === 'Debt pressure' || factor.label === 'Savings strength' || factor.label === 'Payment history' ? '%' : '';

              return (
                <motion.div
                  key={factor.label}
                  whileHover={{ y: -2 }}
                  className={cn('rounded-xl border p-4 transition', toneClass)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/80">
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="text-lg font-semibold">
                      {factor.value}
                      {valueSuffix}
                    </p>
                  </div>
                  <p className="mt-3 text-sm font-medium">{factor.label}</p>
                  <p className="text-xs text-muted-foreground">{factor.status} - {factor.helper}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section className="fintech-card p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold">Interactive Credit History</h2>
              <p className="text-sm text-muted-foreground">Click any month to inspect score, utilization, and payment quality context.</p>
            </div>
            {activePoint ? (
              <div className="rounded-lg border border-primary/25 bg-primary/10 px-3 py-2 text-xs">
                <span className="font-semibold text-primary">{activePoint.month}</span>
                <span className="ml-2 text-muted-foreground">Score {activePoint.score} | Utilization {activePoint.utilization}% | Payment {activePoint.paymentHistory}%</span>
              </div>
            ) : null}
          </div>

          <div className="mt-5 overflow-x-auto">
            <svg width={chartWidth} height={chartHeight} viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="min-w-[640px]">
              <defs>
                <linearGradient id="creditAreaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0.04" />
                </linearGradient>
              </defs>

              {[300, 450, 600, 750, 900].map((value) => {
                const y = chartPadding + ((900 - value) / 600) * chartInnerHeight;
                return (
                  <g key={value}>
                    <line x1={chartPadding} y1={y} x2={chartWidth - chartPadding} y2={y} stroke="hsl(var(--border))" strokeDasharray="4 6" />
                    <text x={2} y={y + 4} fontSize="11" fill="hsl(var(--muted-foreground))">{value}</text>
                  </g>
                );
              })}

              <motion.path d={areaPath} fill="url(#creditAreaGradient)" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }} />
              <motion.path
                d={linePath}
                fill="none"
                stroke="hsl(var(--primary))"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />

              {points.map((point, index) => {
                const active = index === activeHistoryIndex;
                return (
                  <g key={point.month} onClick={() => setActiveHistoryIndex(index)} className="cursor-pointer">
                    <circle cx={point.x} cy={point.y} r={active ? 6 : 4} fill={active ? 'hsl(var(--success))' : 'hsl(var(--primary))'} />
                    <text x={point.x} y={chartHeight - 4} textAnchor="middle" fontSize="11" fill="hsl(var(--muted-foreground))">{point.month}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        <section className="fintech-card p-6 lg:col-span-4">
          <h2 className="text-base font-semibold">Credit Timeline</h2>
          <p className="mt-1 text-sm text-muted-foreground">Event-by-event explainability for credit movement.</p>
          <div className="mt-4 space-y-2">
            {timelineEvents.map((event) => {
              const active = event.id === activeEventId;
              const toneBadge = event.tone === 'success' ? 'success' : event.tone === 'warning' ? 'warning' : event.tone === 'danger' ? 'danger' : 'default';
              return (
                <button
                  key={event.id}
                  type="button"
                  onClick={() => setActiveEventId(event.id)}
                  className={cn(
                    'w-full rounded-lg border px-3 py-2 text-left transition',
                    active ? 'border-primary/40 bg-primary/10' : 'border-border/70 bg-muted/20 hover:border-primary/30',
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{event.month} - {event.title}</p>
                    <Badge variant={toneBadge as 'default' | 'success' | 'warning' | 'danger'}>{event.impact}</Badge>
                  </div>
                </button>
              );
            })}
          </div>

          {activeEvent ? (
            <motion.div
              key={activeEvent.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 rounded-lg border border-border/70 bg-background/70 p-3 text-sm text-muted-foreground"
            >
              {activeEvent.description}
            </motion.div>
          ) : null}
        </section>

        <section className="fintech-card p-6 lg:col-span-6">
          <h2 className="text-base font-semibold">AI Recommendations</h2>
          <div className="mt-4 space-y-3">
            <div className="rounded-lg border border-success/25 bg-success/10 p-3 text-sm">
              <p className="inline-flex items-center gap-2 font-medium text-success"><ShieldCheck className="h-4 w-4" /> Utilization Control</p>
              <p className="mt-1 text-muted-foreground">Keep utilization below 30% to preserve momentum toward premium score bands.</p>
            </div>
            <div className="rounded-lg border border-warning/25 bg-warning/10 p-3 text-sm">
              <p className="inline-flex items-center gap-2 font-medium text-warning"><CircleAlert className="h-4 w-4" /> Payment Consistency</p>
              <p className="mt-1 text-muted-foreground">Enable autopay to maintain strong payment history and reduce volatility risk.</p>
            </div>
            <div className="rounded-lg border border-primary/25 bg-primary/10 p-3 text-sm">
              <p className="inline-flex items-center gap-2 font-medium text-primary"><Sparkles className="h-4 w-4" /> Savings Buffer</p>
              <p className="mt-1 text-muted-foreground">Increase savings by 8% to improve resilience and reduce debt pressure.</p>
            </div>
          </div>
        </section>

        <section className="fintech-card p-6 lg:col-span-6">
          <h2 className="text-base font-semibold">Credit Improvement Playbook</h2>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2 rounded-lg border border-border/70 bg-muted/20 p-3"><TrendingUp className="mt-0.5 h-4 w-4 text-success" />Pay before statement close to lower reported utilization.</li>
            <li className="flex gap-2 rounded-lg border border-border/70 bg-muted/20 p-3"><ShieldAlert className="mt-0.5 h-4 w-4 text-warning" />Avoid new hard inquiries for 60-90 days during score recovery.</li>
            <li className="flex gap-2 rounded-lg border border-border/70 bg-muted/20 p-3"><BadgeCheck className="mt-0.5 h-4 w-4 text-primary" />Keep oldest accounts active to preserve average account age.</li>
          </ul>
          <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <BrainCircuit className="h-3.5 w-3.5" /> AI suggests increasing savings by 8% and reducing utilization by 5%.
          </div>
        </section>
      </div>
    </div>
  );
}
