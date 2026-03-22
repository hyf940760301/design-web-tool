import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap',
    'text-sm font-medium transition-all duration-200 ease-out',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50 focus-visible:ring-offset-2',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:scale-[0.98]',
    'select-none',
  ],
  {
    variants: {
      variant: {
        default: [
          'brand-gradient-bg text-white shadow-sm',
          'hover:shadow-md hover:brightness-110',
        ],
        secondary: [
          'bg-brand-light text-brand dark:bg-brand-light dark:text-brand',
          'hover:bg-brand/20',
        ],
        outline: [
          'border border-brand text-brand bg-transparent',
          'hover:bg-brand/10',
          'dark:border-brand dark:text-brand',
        ],
        ghost: [
          'text-text-secondary bg-transparent',
          'hover:bg-border hover:text-text-primary',
          'dark:text-text-secondary-dark dark:hover:bg-border-dark dark:hover:text-text-primary-dark',
        ],
        destructive: [
          'bg-accent-red text-white',
          'hover:bg-accent-red/90',
        ],
      },
      size: {
        sm: 'h-8 rounded-lg px-3 text-xs',
        md: 'h-10 rounded-[10px] px-5 text-sm',
        lg: 'h-12 rounded-[10px] px-8 text-base',
        icon: 'h-10 w-10 rounded-[10px]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
