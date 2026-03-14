'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BellRing,
  Brain,
  ChevronDown,
  CreditCard,
  Fingerprint,
  Gauge,
  Goal,
  KeyRound,
  Menu,
  Radar,
  ShieldCheck,
  Sparkles,
  Waypoints,
  X,
} from 'lucide-react';
import { PRODUCT_NAME, PRODUCT_TAGLINE } from '@/lib/brand';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AppLogo } from '@/components/shared/app-logo';
import { cn } from '@/utils';

type Feature = {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: string;
};

const features: Feature[] = [
  {
    title: 'AI Financial Advisor',
    description: 'Personal financial copilot for behavior-driven planning and weekly improvement workflows.',
    icon: Brain,
    tone: 'from-primary/25 to-primary/5',
  },
  {
    title: 'Credit Intelligence',
    description: 'Bureau simulation, score movement explainability, and actionable credit optimization.',
    icon: CreditCard,
    tone: 'from-success/25 to-success/5',
  },
  {
    title: 'Identity Verification',
    description: 'PAN-led onboarding confidence with secure profile validation and trust signals.',
    icon: Fingerprint,
    tone: 'from-warning/25 to-warning/5',
  },
  {
    title: 'Realtime Financial Alerts',
    description: 'Critical alerts for spend spikes, debt pressure, and behavior drifts as they happen.',
    icon: BellRing,
    tone: 'from-error/20 to-error/5',
  },
  {
    title: 'Risk Intelligence',
    description: 'Predictive risk scoring from credit, savings, goals, and behavioral volatility.',
    icon: Radar,
    tone: 'from-accent/20 to-primary/5',
  },
  {
    title: 'Goals Tracking',
    description: 'Timeline-aware goal planning with feasibility scoring and AI-backed edits.',
    icon: Goal,
    tone: 'from-primary/20 to-success/5',
  },
  {
    title: 'API Key Vault',
    description: 'Provider-aware AI key management for secure and configurable inference routing.',
    icon: KeyRound,
    tone: 'from-secondary/20 to-primary/5',
  },
  {
    title: 'Financial Health Score',
    description: 'Unified metric combining credit, risk, savings, and goals to track financial posture.',
    icon: Gauge,
    tone: 'from-success/25 to-primary/5',
  },
];

const faqs = [
  {
    q: 'Can we embed FinTab into our existing product stack?',
    a: 'Yes. FinTab is designed as embeddable financial infrastructure with modular surfaces and API-first workflows.',
  },
  {
    q: 'Is this architecture suitable for regulated fintech products?',
    a: 'The platform is built for trust-sensitive workloads with secure identity flows, role-aware access, and auditable states.',
  },
  {
    q: 'How quickly can teams ship with this platform?',
    a: 'Most teams launch onboarding, credit intelligence, and alert-driven coaching in weeks using the modular architecture.',
  },
];

const testimonials = [
  {
    name: 'Priya Mehta',
    role: 'Product Lead, FinEdge',
    quote: 'FinTab became our core financial intelligence layer in one sprint cycle.',
  },
  {
    name: 'Arjun Patel',
    role: 'Founder, Ledgerly',
    quote: 'Credit explainability and realtime alerts changed retention and trust instantly.',
  },
  {
    name: 'Maya Rao',
    role: 'Head of Growth, Nivest',
    quote: 'The onboarding + coaching flow increased activation with almost no redesign debt.',
  },
];

function SectionHeading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <h2 className="font-display text-3xl font-semibold tracking-tight text-foreground md:text-4xl">{title}</h2>
      <p className="mt-3 text-base text-muted-foreground md:text-lg">{subtitle}</p>
    </div>
  );
}

export function LandingPage() {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroTilt, setHeroTilt] = useState({ rotateX: 8, rotateY: -11, x: 0, y: 0 });
  const [footerGlow, setFooterGlow] = useState({ x: 50, y: 50, active: false });

  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_10%,rgba(59,91,255,0.28),transparent_42%),radial-gradient(circle_at_95%_0%,rgba(16,185,129,0.22),transparent_34%),radial-gradient(circle_at_50%_90%,rgba(109,76,255,0.16),transparent_45%)]" />
      <div className="pointer-events-none absolute -left-24 top-36 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-52 h-80 w-80 rounded-full bg-success/20 blur-3xl" />

      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <AppLogo href="/" />

          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#features" className="transition hover:text-foreground">Features</a>
            <a href="#how-it-works" className="transition hover:text-foreground">How it works</a>
            <a href="#architecture" className="transition hover:text-foreground">Platform</a>
            <a href="#pricing" className="transition hover:text-foreground">Pricing</a>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" onClick={() => router.push('/login')}>Login</Button>
            <Button onClick={() => router.push('/signup')}>Signup</Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((s) => !s)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-border bg-background md:hidden"
            >
              <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 text-sm">
                <a href="#features" onClick={() => setMobileOpen(false)}>Features</a>
                <a href="#how-it-works" onClick={() => setMobileOpen(false)}>How it works</a>
                <a href="#architecture" onClick={() => setMobileOpen(false)}>Platform</a>
                <a href="#pricing" onClick={() => setMobileOpen(false)}>Pricing</a>
                <Link href="/login" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link href="/signup" onClick={() => setMobileOpen(false)} className="font-semibold text-primary">Signup</Link>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <main className="relative z-10">
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 md:px-6 md:pb-24 md:pt-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6"
            >
              <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-primary">
                <Sparkles className="mr-1 h-3.5 w-3.5" /> AI Financial Infrastructure
              </span>
              <h1 className="mt-5 font-display text-4xl font-semibold leading-tight md:text-6xl">
                {PRODUCT_NAME}
              </h1>
              <p className="mt-4 max-w-xl text-lg text-muted-foreground md:text-xl">{PRODUCT_TAGLINE}</p>
              <p className="mt-5 max-w-xl text-sm text-muted-foreground">
                Build trust-first fintech products with AI coaching, credit intelligence, risk prediction, identity confidence, and realtime alerts in one infrastructure layer.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" onClick={() => router.push('/signup')}>Get Started</Button>
                <Button size="lg" variant="outline" onClick={() => router.push('/login')}>View Demo</Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="lg:col-span-6"
            >
              <div
                className="relative [perspective:1200px]"
                onMouseMove={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect();
                  const px = (event.clientX - rect.left) / rect.width - 0.5;
                  const py = (event.clientY - rect.top) / rect.height - 0.5;

                  setHeroTilt({
                    rotateX: 8 - py * 14,
                    rotateY: -11 + px * 18,
                    x: px * 5,
                    y: py * 5,
                  });
                }}
                onMouseLeave={() => setHeroTilt({ rotateX: 8, rotateY: -11, x: 0, y: 0 })}
              >
                <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-primary/20 via-success/10 to-accent/20 blur-2xl" />
                <motion.div
                  animate={{
                    rotateX: heroTilt.rotateX,
                    rotateY: heroTilt.rotateY,
                    x: heroTilt.x,
                    y: heroTilt.y,
                  }}
                  transition={{ type: 'spring', stiffness: 140, damping: 18, mass: 0.7 }}
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <Card className="relative overflow-hidden border-primary/20 bg-card/95 shadow-elevated">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Waypoints className="h-5 w-5 text-primary" /> Mission Control Dashboard
                      </CardTitle>
                      <CardDescription>Unified control plane across credit, risk, savings, identity, and goals.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid gap-3 sm:grid-cols-3">
                        {[
                          { label: 'Financial Health', value: '84/100', tone: 'text-success' },
                          { label: 'Credit Score', value: '742', tone: 'text-primary' },
                          { label: 'Risk Signal', value: 'Low', tone: 'text-success' },
                        ].map((item) => (
                          <div key={item.label} className="rounded-lg border border-border/70 bg-muted/20 p-3">
                            <p className="text-xs text-muted-foreground">{item.label}</p>
                            <p className={cn('mt-1 text-xl font-semibold', item.tone)}>{item.value}</p>
                          </div>
                        ))}
                      </div>
                      <div className="rounded-xl border border-border/70 bg-gradient-to-br from-primary/15 via-background to-success/10 p-4">
                        <p className="text-xs uppercase tracking-wide text-muted-foreground">Realtime intelligence stream</p>
                        <div className="mt-3 space-y-2 text-sm">
                          <p className="rounded-md border border-success/30 bg-success/10 px-3 py-2">Credit utilization improved by 4% this cycle</p>
                          <p className="rounded-md border border-warning/30 bg-warning/10 px-3 py-2">Spend velocity up 12% in discretionary category</p>
                          <p className="rounded-md border border-primary/30 bg-primary/10 px-3 py-2">AI suggests raising monthly savings by 8%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <SectionHeading
            title="Platform Features"
            subtitle="All core fintech intelligence modules connected into one composable infrastructure layer."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-90px' }}
                  transition={{ delay: index * 0.05, duration: 0.32 }}
                >
                  <Card className="group h-full overflow-hidden border-border/80">
                    <CardHeader>
                      <div className={cn('mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br', feature.tone)}>
                        <Icon className="h-5 w-5 text-foreground" />
                      </div>
                      <CardTitle className="text-base">{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <SectionHeading
            title="How It Works"
            subtitle="From onboarding to actionable intelligence in four product-ready steps."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {['Connect profile', 'Analyze finances', 'Get AI insights', 'Improve financial health'].map((step, i) => (
              <Card key={step} className="relative overflow-hidden">
                <CardHeader>
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary">Step {i + 1}</span>
                  <CardTitle className="mt-2 text-lg">{step}</CardTitle>
                </CardHeader>
                <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-primary/70 to-success/50" />
              </Card>
            ))}
          </div>
        </section>

        <section id="architecture" className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <SectionHeading
            title="Infrastructure Architecture Preview"
            subtitle="A 3D-style module map that mirrors your product mission: trust, intelligence, and continuous improvement."
          />

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-8">
              <CardHeader>
                <CardTitle>Data-to-Decision Pipeline</CardTitle>
                <CardDescription>Identity and financial signals flow through intelligence modules to produce explainable outcomes.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 md:grid-cols-3">
                  {['Identity + PAN Layer', 'AI + Credit + Risk Engines', 'Alerts + Goals + Score Outputs'].map((item, idx) => (
                    <div key={item} className="rounded-xl border border-border/70 bg-muted/25 p-3">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground">Layer {idx + 1}</p>
                      <p className="mt-1 text-sm font-medium">{item}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl border border-border/70 bg-gradient-to-br from-primary/12 via-background to-success/10 p-4">
                  <div className="grid grid-cols-6 gap-2">
                    {[38, 54, 49, 65, 72, 84].map((h, idx) => (
                      <div key={idx} className="rounded-md bg-primary/80" style={{ height: `${h}px` }} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-4">
              <CardHeader>
                <CardTitle>Mission Outcomes</CardTitle>
                <CardDescription>What end users and product teams get from FinTab.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="rounded-md border border-success/30 bg-success/10 p-3">Higher trust at onboarding with verified identity signals.</p>
                <p className="rounded-md border border-primary/30 bg-primary/10 p-3">Faster decisioning from AI coaching and credit intelligence.</p>
                <p className="rounded-md border border-warning/30 bg-warning/10 p-3">Continuous risk mitigation with realtime alerts and goal nudges.</p>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <SectionHeading
            title="Why Teams Choose FinTab"
            subtitle="Modern fintech builders use FinTab as the intelligence layer behind customer financial wellness."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {['AI powered', 'Realtime insights', 'Embeddable APIs', 'Secure infrastructure'].map((benefit) => (
              <div key={benefit} className="rounded-xl border border-border/80 bg-card p-5 text-sm font-medium shadow-card">
                <ShieldCheck className="mb-3 h-5 w-5 text-success" />
                {benefit}
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
          <SectionHeading title="Customer Stories" subtitle="Mock social proof for your 2026 marketing narrative." />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <Card key={item.name}>
                <CardContent className="pt-6">
                  <p className="text-sm leading-6 text-muted-foreground">&ldquo;{item.quote}&rdquo;</p>
                  <p className="mt-4 font-semibold">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{item.role}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-24">
          <SectionHeading title="FAQ" subtitle="Answers for product, compliance, and platform teams." />
          <div className="mt-10 space-y-3">
            {faqs.map((item, i) => {
              const open = openFaq === i;
              return (
                <button
                  key={item.q}
                  className={cn(
                    'w-full rounded-xl border border-border bg-card p-4 text-left transition-colors',
                    open ? 'border-primary/30' : 'hover:border-primary/25',
                  )}
                  onClick={() => setOpenFaq(open ? null : i)}
                  aria-expanded={open}
                >
                  <span className="flex items-center justify-between gap-3 text-sm font-semibold md:text-base">
                    {item.q}
                    <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
                  </span>
                  {open ? <p className="mt-2 text-sm text-muted-foreground">{item.a}</p> : null}
                </button>
              );
            })}
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-7xl px-4 pb-20 pt-6 md:px-6 md:pb-24">
          <div className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/14 via-background to-success/14 p-8 text-center">
            <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-primary/25 blur-3xl" />
            <ShieldCheck className="mx-auto h-8 w-8 text-primary" />
            <h3 className="mt-4 font-display text-3xl font-semibold">Start improving your financial health today.</h3>
            <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">
              Launch onboarding, AI coaching, credit intelligence, and realtime risk awareness from one financial infrastructure stack.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={() => router.push('/signup')}>Get Started</Button>
              <Button size="lg" variant="outline" onClick={() => router.push('/login')}>View Demo</Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border/80 bg-gradient-to-b from-background/90 to-muted/20">
        <div className="mx-auto max-w-7xl px-4 pt-8 md:px-6">
          <div
            className="relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-muted/40 via-background to-primary/5 p-6 md:p-10"
            onMouseEnter={() => setFooterGlow((prev) => ({ ...prev, active: true }))}
            onMouseLeave={() => setFooterGlow((prev) => ({ ...prev, active: false }))}
            onMouseMove={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              const x = ((event.clientX - rect.left) / rect.width) * 100;
              const y = ((event.clientY - rect.top) / rect.height) * 100;
              setFooterGlow({ x, y, active: true });
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-300"
              style={{
                opacity: footerGlow.active ? 1 : 0,
                background: `radial-gradient(360px circle at ${footerGlow.x}% ${footerGlow.y}%, rgba(255,255,255,0.28), transparent 62%)`,
              }}
            />
            <div className="relative space-y-3 text-center">
              <p className="font-display text-[clamp(3rem,12vw,8rem)] font-semibold leading-none tracking-tight text-slate-400/75">
                FinTab
              </p>
              <p className="mx-auto max-w-2xl text-sm text-muted-foreground md:text-base">
                AI Financial Infrastructure for Modern Fintech
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-5 flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between md:px-6">
          <p>(c) {new Date().getFullYear()} {PRODUCT_NAME}</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/login" className="hover:text-foreground">Login</Link>
            <Link href="/signup" className="hover:text-foreground">Signup</Link>
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
