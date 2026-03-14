import { cn } from '@/utils';

export function Badge({
  className,
  variant = 'default',
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { variant?: 'default' | 'success' | 'warning' | 'danger' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide',
        variant === 'default' && 'border-border bg-muted text-foreground',
        variant === 'success' && 'border-success/25 bg-success/15 text-success',
        variant === 'warning' && 'border-warning/25 bg-warning/15 text-warning',
        variant === 'danger' && 'border-error/25 bg-error/15 text-error',
        className,
      )}
      {...props}
    />
  );
}

