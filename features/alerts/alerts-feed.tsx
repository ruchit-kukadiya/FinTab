'use client';

import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useRealtimeAlerts } from '@/hooks/use-realtime-alerts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AlertItem {
  id: string;
  type: string;
  message: string;
  severity: 'low' | 'medium' | 'high';
  read: boolean;
  created_at: string;
}

export function AlertsFeed({ userId, initialAlerts }: { userId: string; initialAlerts: AlertItem[] }) {
  const [alerts, setAlerts] = useState<AlertItem[]>(initialAlerts);

  const { connected } = useRealtimeAlerts(userId, async () => {
    const res = await fetch('/api/alerts');
    if (!res.ok) return;
    const data = await res.json();
    setAlerts(data.alerts ?? []);
    toast.info('New financial alert received');
  });

  const unreadCount = useMemo(() => alerts.filter((a) => !a.read).length, [alerts]);

  const markRead = async (id: string) => {
    const res = await fetch('/api/alerts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });

    if (!res.ok) {
      toast.error('Unable to mark as read');
      return;
    }

    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, read: true } : a)));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alerts ({unreadCount} unread)</CardTitle>
        <CardDescription>
          Realtime status: <span className={connected ? 'text-success' : 'text-warning'}>{connected ? 'Connected' : 'Connecting...'}</span>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {alerts.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-6 text-center">
            <p className="text-sm font-medium">No alerts available.</p>
            <p className="mt-1 text-xs text-muted-foreground">You will see realtime events here.</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {alerts.map((alert) => (
              <motion.div
                key={alert.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                className="rounded-lg border border-border p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{alert.type}</p>
                  <Badge
                    variant={
                      alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'success'
                    }
                  >
                    {alert.severity}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{alert.message}</p>
                {!alert.read ? (
                  <Button className="mt-3" size="sm" variant="outline" onClick={() => markRead(alert.id)}>
                    Mark as read
                  </Button>
                ) : (
                  <p className="mt-3 text-xs text-success">Read</p>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
