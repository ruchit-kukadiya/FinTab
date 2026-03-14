'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { cn } from '@/utils';
import { navItems } from './nav-items';
import { AlertsDropdown } from './alerts-dropdown';
import { UserMenu } from './user-menu';

export function AppTopbar({
  fullName,
  email,
}: {
  fullName?: string | null;
  email: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <header className="glass sticky top-0 z-30 border-b border-border/70">
      <div className="flex h-16 items-center justify-between gap-3 px-4 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen((s) => !s)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            <span className="sr-only">Menu</span>
            <span className="flex flex-col gap-1">
              <span className={cn('block h-0.5 w-4 bg-foreground transition-all', open && 'translate-y-1.5 rotate-45')} />
              <span className={cn('block h-0.5 w-4 bg-foreground transition-all', open && 'opacity-0')} />
              <span className={cn('block h-0.5 w-4 bg-foreground transition-all', open && '-translate-y-1.5 -rotate-45')} />
            </span>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <AlertsDropdown />
          <UserMenu email={email} fullName={fullName} />
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border/70 bg-card/95 px-4 py-3 lg:hidden"
          >
            <nav className="space-y-1" aria-label="Mobile primary">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                    onClick={() => setOpen(false)}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
