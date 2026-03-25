'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon';
  size?: 'sm' | 'md' | 'lg';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium tracking-wide transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-lavender focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';
    
    const variants = {
      primary: 'bg-lavender text-dark hover:bg-lavender-500 active:scale-[0.98]',
      secondary: 'bg-transparent border border-lavender text-lavender hover:bg-lavender hover:text-dark active:scale-[0.98]',
      ghost: 'bg-transparent text-[var(--color-text)] hover:bg-[var(--color-border)] active:scale-[0.98]',
      icon: 'bg-transparent text-[var(--color-text)] hover:text-lavender hover:bg-[var(--color-border)] rounded-full p-2',
    };

    const sizes = {
      sm: 'px-4 py-2 text-sm rounded',
      md: 'px-6 py-3 text-base rounded',
      lg: 'px-8 py-4 text-lg rounded-lg',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button };
