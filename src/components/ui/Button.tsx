import type { ButtonHTMLAttributes } from 'react';
import { Spinner } from './Feedback';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT: Record<Variant, string> = {
  primary:
    'bg-v2-golden-300 text-secondary hover:bg-primary-dark disabled:bg-v2-golden-100 disabled:text-v2-button-disabled-text',
  secondary: 'bg-white border border-v2-border-300 text-secondary hover:bg-v2-bg-dashboard disabled:opacity-50',
  ghost: 'text-secondary hover:bg-black/5 disabled:opacity-50',
  danger: 'bg-v2-error-red text-white hover:opacity-90 disabled:opacity-50',
};

export function Button({
  variant = 'primary',
  loading,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${VARIANT[variant]} ${className}`}
    >
      {loading && <Spinner small />}
      {children}
    </button>
  );
}
