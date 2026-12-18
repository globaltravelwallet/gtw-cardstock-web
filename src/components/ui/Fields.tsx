import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';

interface FieldChrome {
  label: string;
  error?: string;
  hint?: ReactNode;
  optional?: boolean;
}

const control = (error?: string) =>
  `w-full border rounded-xl px-4 py-3.5 text-sm text-v2-input-color bg-white outline-none focus:border-v2-golden-300 placeholder:text-v2-neutral-400 ${
    error ? 'border-v2-error-red' : 'border-v2-border-300'
  }`;

function Chrome({ id, label, error, hint, optional, children, className = '' }: FieldChrome & { id: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium text-v2-input-label mb-2">
        {label}
        {optional && <span className="text-v2-neutral-400"> (Optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-v2-text-subtitle mt-1">{hint}</p>}
      {error && <p className="text-sm text-v2-error-red mt-1">{error}</p>}
    </div>
  );
}

export function TextField({ label, error, hint, optional, className, id, ...rest }: FieldChrome & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Chrome id={fieldId} label={label} error={error} hint={hint} optional={optional} className={className}>
      <input id={fieldId} aria-invalid={!!error} {...rest} className={control(error)} />
    </Chrome>
  );
}

export function SelectField({ label, error, hint, optional, className, id, children, ...rest }: FieldChrome & SelectHTMLAttributes<HTMLSelectElement>) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Chrome id={fieldId} label={label} error={error} hint={hint} optional={optional} className={className}>
      <select id={fieldId} aria-invalid={!!error} {...rest} className={control(error)}>
        {children}
      </select>
    </Chrome>
  );
}

export function TextAreaField({ label, error, hint, optional, className, id, ...rest }: FieldChrome & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <Chrome id={fieldId} label={label} error={error} hint={hint} optional={optional} className={className}>
      <textarea id={fieldId} aria-invalid={!!error} rows={3} {...rest} className={control(error)} />
    </Chrome>
  );
}
