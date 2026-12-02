import * as React from 'react';
import { cn } from '@/src/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'safe';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-gradient-to-r from-[#DB2777] to-[#EC4899] text-white shadow-[0_6px_20px_rgba(236,72,153,0.35)] hover:brightness-110 active:scale-[0.98]',
      secondary:
        'bg-[#FCE7F3] text-[#9D174D] border border-[#F9A8D4]/60 hover:bg-[#FBCFE8]/70 dark:bg-[#1F1F29] dark:text-[#FBCFE8] dark:border-white/10 dark:hover:bg-[#282836] active:scale-[0.98]',
      outline:
        'bg-transparent border border-[#DB2777]/25 text-[#831843] hover:bg-[#FCE7F3]/50 dark:border-white/15 dark:text-white dark:hover:bg-white/5 active:scale-[0.98]',
      ghost:
        'bg-transparent text-[#6B4C5B] hover:text-[#1F1218] hover:bg-[#FCE7F3]/50 dark:text-white/80 dark:hover:text-white dark:hover:bg-white/5',
      danger:
        'bg-[#EF4444]/10 text-[#B91C1C] border border-[#EF4444]/35 hover:bg-[#EF4444]/20 dark:bg-[#EF4444]/15 dark:text-[#FCA5A5] dark:border-[#EF4444]/40 dark:hover:bg-[#EF4444]/25 active:scale-[0.98]',
      safe: 'bg-[#22C55E] text-[#052E16] font-semibold hover:bg-[#22C55E]/90 active:scale-[0.98]',
    };

    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-9 px-3.5 text-xs rounded-xl',
      md: 'h-11 px-5 text-sm rounded-2xl',
      lg: 'h-13 px-6 text-base rounded-2xl',
      icon: 'h-11 w-11 rounded-full p-0',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F472B6] disabled:pointer-events-none disabled:opacity-40 cursor-pointer select-none whitespace-nowrap shrink-0',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
