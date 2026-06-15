type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

interface Props {
  tone?: Tone;
  children: React.ReactNode;
}

const classes: Record<Tone, string> = {
  neutral: 'border-surface-700 bg-surface-800 text-surface-300',
  success: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
  warning: 'border-amber-400/25 bg-amber-400/10 text-amber-300',
  danger: 'border-red-400/25 bg-red-400/10 text-red-300',
  info: 'border-sky-400/25 bg-sky-400/10 text-sky-300',
};

export default function StatusBadge({ tone = 'neutral', children }: Props) {
  return (
    <span className={`inline-flex h-7 items-center gap-1 rounded-full border px-3 text-xs font-semibold ${classes[tone]}`}>
      {children}
    </span>
  );
}
