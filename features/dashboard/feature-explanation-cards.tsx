'use client';

import { ArrowUpRight, Brain, CreditCard, Goal, ShieldAlert, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const cards = [
  {
    title: 'AI Advisor',
    description: 'Personal financial copilot for day-to-day money decisions.',
    icon: Brain,
    href: '/ai-advisor',
  },
  {
    title: 'Credit Intelligence',
    description: 'Credit score trends, bureau simulation, and factors.',
    icon: CreditCard,
    href: '/credit',
  },
  {
    title: 'Risk Intelligence',
    description: 'Predictive risk module with trend graph and proactive alerts.',
    icon: ShieldAlert,
    href: '/dashboard#risk-intelligence',
  },
  {
    title: 'Identity Verification',
    description: 'Secure PAN-based profile verification and identity controls.',
    icon: ShieldCheck,
    href: '/identity',
  },
  {
    title: 'Goals',
    description: 'Track emergency funds, purchases, and long-term savings plans.',
    icon: Goal,
    href: '/goals',
  },
] as const;

export function FeatureExplanationCards() {
  return (
    <section className="space-y-4" aria-label="Platform modules">
      <div>
        <h2 className="text-xl font-semibold">Platform Modules</h2>
        <p className="text-sm text-muted-foreground">Infrastructure modules for credit, risk, identity, and goals execution.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div key={card.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
              <Link href={card.href} className="block h-full">
                <Card className="group h-full border-border/80 transition-all hover:-translate-y-1 hover:border-primary/35 hover:shadow-elevated">
                  <CardHeader>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-4 w-4" />
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                    <CardTitle className="text-sm">{card.title}</CardTitle>
                    <CardDescription className="text-xs leading-5">{card.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
