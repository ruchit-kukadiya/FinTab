import { cn } from '@/utils';

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        'w-full rounded-md border border-input bg-background px-3 py-2.5 text-sm outline-none ring-offset-background',
        'placeholder:text-muted-foreground/90',
        'focus-visible:ring-2 focus-visible:ring-primary/35 focus-visible:border-primary/50',
        'disabled:cursor-not-allowed disabled:opacity-60',
        props.className,
      )}
    />
  );
}

