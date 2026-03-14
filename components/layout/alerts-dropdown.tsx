'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck, CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/utils';

interface AlertItem {
  id: string;
  type: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  read: boolean;
  created_at: string;
}

const severityStyle: Record<AlertItem['severity'], { label: string; color: string }> = {
  high: { label: 'Critical', color: 'text-error' },
  medium: { label: 'Warning', color: 'text-warning' },
  low: { label: 'Info', color: 'text-success' },
};

export function AlertsDropdown() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const unreadCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);

  const fetchAlerts = async () => {
    // Lightweight pull model keeps header alerts fresh without blocking page rendering.
    const res = await fetch('/api/alerts', { cache: 'no-store' });
    if (!res.ok) {
      setLoading(false);
      return;
    }
    const data = await res.json();
    setAlerts(data.alerts ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchAlerts().catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onOutside = (event: MouseEvent) => {
      if (!panelRef.current) return;
      if (!panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const markRead = async (id: string) => {
    const res = await fetch('/api/alerts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });

    if (!res.ok) return;
    setAlerts((prev) => prev.map((item) => (item.id === id ? { ...item, read: true } : item)));
  };

  return (
    <div className="relative" ref={panelRef}>
      <Button
        variant="outline"
        size="icon"
        aria-label="Open alerts"
        onClick={() => {
          setOpen((s) => !s);
          if (!open) fetchAlerts().catch(() => undefined);
        }}
      >
        <Bell className="h-4 w-4" />
      </Button>
      {unreadCount > 0 ? (
        <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-error px-1 text-[10px] font-bold text-white">
          {unreadCount}
        </span>
      ) : null}

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="absolute right-0 z-50 mt-2 w-[360px] rounded-xl border border-border bg-card p-3 shadow-elevated"
          >
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold">Alerts</p>
              <Link href="/alerts" className="text-xs font-semibold text-primary" onClick={() => setOpen(false)}>
                View all alerts
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2">
                <div className="skeleton-shimmer h-12 rounded-md" />
                <div className="skeleton-shimmer h-12 rounded-md" />
              </div>
            ) : alerts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                No alerts yet.
              </div>
            ) : (
              <div className="space-y-2">
                {alerts.slice(0, 4).map((alert) => {
                  const style = severityStyle[alert.severity];
                  return (
                    <div key={alert.id} className="rounded-lg border border-border/80 bg-muted/25 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <CircleAlert className={cn('h-3.5 w-3.5', style.color)} />
                          <p className={cn('text-[11px] font-semibold uppercase tracking-wide', style.color)}>
                            {style.label}
                          </p>
                        </div>
                        {!alert.read ? (
                          <button
                            type="button"
                            className="text-[11px] font-semibold text-primary"
                            onClick={() => markRead(alert.id)}
                          >
                            Mark as read
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                            <CheckCheck className="h-3.5 w-3.5" /> Read
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-foreground">{alert.message}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}


