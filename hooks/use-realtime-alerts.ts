'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useRealtimeAlerts(userId: string, onIncoming: () => void) {
  const [connected, setConnected] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel(`alerts-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'alerts',
          filter: `user_id=eq.${userId}`,
        },
        () => {
          onIncoming();
          setConnected(true);
          const ctx = new AudioContext();
          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();
          oscillator.connect(gainNode);
          gainNode.connect(ctx.destination);
          oscillator.frequency.value = 880;
          gainNode.gain.value = 0.05;
          oscillator.start();
          setTimeout(() => {
            oscillator.stop();
            ctx.close().catch(() => undefined);
          }, 140);
        },
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel).catch(() => undefined);
    };
  }, [onIncoming, supabase, userId]);

  return { connected };
}
