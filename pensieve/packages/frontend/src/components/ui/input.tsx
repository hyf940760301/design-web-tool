import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-lg border bg-transparent px-3 py-2 text-sm',
          'border-border dark:border-border-dark',
          'text-text-primary dark:text-text-primary-dark',
          'placeholder:text-text-tertiary dark:placeholder:text-text-tertiary-dark',
          'transition-all duration-200 ease-out',
          'focus:outline-none focus:ring-0',
          'focus:border-transparent focus:bg-surface-card dark:focus:bg-surface-card-dark',
          'focus:shadow-[0_0_0_2px] focus:shadow-brand/40',
          'disabled:cursor-not-allowed disabled:opacity-50',
          'file:border-0 file:bg-transparent file:text-sm file:font-medium',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input };
