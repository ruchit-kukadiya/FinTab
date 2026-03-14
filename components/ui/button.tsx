'use client';

import * as React from 'react';
import { cn } from '@/utils';

export function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'default' | 'outline' | 'ghost' | 'destructive' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
}) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md text-sm font-semibold transition-all duration-200',
        'disabled:pointer-events-none disabled:opacity-60',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
        variant === 'default' &&
          'bg-primary text-primary-foreground shadow-card hover:-translate-y-0.5 hover:shadow-elevated',
        variant === 'secondary' && 'bg-secondary text-secondary-foreground hover:opacity-90',
        variant === 'outline' &&
          'border border-border bg-card text-foreground hover:border-primary/35 hover:bg-muted/60 hover:text-foreground',
        variant === 'ghost' && 'text-muted-foreground hover:bg-muted hover:text-foreground',
        variant === 'destructive' && 'bg-destructive text-white hover:opacity-90',
        size === 'default' && 'h-10 px-4 py-2',
        size === 'sm' && 'h-9 px-3 text-xs',
        size === 'lg' && 'h-11 px-6 text-base',
        size === 'icon' && 'h-10 w-10',
        className,
      )}
      {...props}
    />
  );
}

