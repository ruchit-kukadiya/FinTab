import type { Route } from 'next';
import type { ComponentType } from 'react';
import { Brain, CreditCard, Goal, LayoutDashboard } from 'lucide-react';

export const navItems: Array<{ href: Route; label: string; icon: ComponentType<{ className?: string }> }> = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/ai-advisor', label: 'AI Advisor', icon: Brain },
  { href: '/credit', label: 'Credit', icon: CreditCard },
  { href: '/goals', label: 'Goals', icon: Goal },
];
