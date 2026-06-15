import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  icon: ReactNode;
}

export default function IconButton({ active = false, icon, className = '', ...props }: Props) {
  return (
    <button
      className={`grid h-10 w-10 place-items-center rounded-md transition-all duration-150 ${
        active
          ? 'bg-primary-500 text-white shadow-[0_12px_28px_rgba(14,165,233,0.25)]'
          : 'text-surface-400 hover:bg-surface-800 hover:text-surface-100'
      } ${className}`}
      {...props}
    >
      {icon}
    </button>
  );
}
