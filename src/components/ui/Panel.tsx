import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  heading?: ReactNode;
  action?: ReactNode;
}

export default function Panel({ heading, action, className = '', children, ...props }: Props) {
  return (
    <section
      className={`rounded-lg border border-surface-700/80 bg-surface-900/82 shadow-[0_20px_70px_rgba(0,0,0,0.22)] ${className}`}
      {...props}
    >
      {(heading || action) && (
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-surface-800 px-4">
          {heading && <div className="text-xs font-bold uppercase tracking-[0.14em] text-surface-300">{heading}</div>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
