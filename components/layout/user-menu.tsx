'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, CircleUserRound, LogOut, ShieldCheck, Settings2, User } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/utils';

export function UserMenu({
  email,
  fullName,
}: {
  email: string;
  fullName?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  useEffect(() => {
    const onOutside = (event: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const initials = useMemo(() => {
    if (fullName) {
      return fullName
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
    }
    return email.slice(0, 2).toUpperCase();
  }, [email, fullName]);

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.replace('/login');
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-left hover:border-primary/35"
        onClick={() => setOpen((s) => !s)}
        aria-label="Open user menu"
        aria-expanded={open}
      >
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
          {initials}
        </span>
        <span className="hidden md:block">
          <span className="block max-w-[180px] truncate text-sm font-medium">{email}</span>
        </span>
        <ChevronDown className={cn('h-4 w-4 text-muted-foreground transition-transform', open && 'rotate-180')} />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-border bg-card p-2 shadow-elevated"
          >
            <div className="flex items-center gap-3 rounded-lg px-2 py-2">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/12 text-primary">
                <CircleUserRound className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{fullName ?? 'User'}</p>
                <p className="text-xs text-muted-foreground">{email}</p>
              </div>
            </div>

            <div className="my-2 h-px bg-border" />

            <div className="space-y-1">
              <Link href="/profile" className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted" onClick={() => setOpen(false)}>
                <User className="h-4 w-4" /> Profile
              </Link>
              <Link href="/identity" className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted" onClick={() => setOpen(false)}>
                <ShieldCheck className="h-4 w-4" /> Identity
              </Link>
              <Link href="/settings" className="flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-muted" onClick={() => setOpen(false)}>
                <Settings2 className="h-4 w-4" /> Settings
              </Link>
            </div>

            <div className="my-2 h-px bg-border" />

            <button
              type="button"
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-error hover:bg-error/10"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
