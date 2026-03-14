import { cn } from '@/utils';

export function Label(props: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label {...props} className={cn('text-sm font-medium', props.className)} />;
}
