
import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'muted';
  hover?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', hover = false, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-xl border p-4 transition-colors',
          
          // Variants
          variant === 'default' && 'border-border bg-card text-card-foreground shadow-sm',
          variant === 'muted' && 'border-border bg-muted text-foreground',

          // Hover effects
          hover && 'hover:-translate-y-1 hover:shadow-lg',
          hover && 'hover:border-brand-500/30',

          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
