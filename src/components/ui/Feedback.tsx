import { AlertCircle } from 'lucide-react';
import type { ReactNode } from 'react';

export function Spinner({ small }: { small?: boolean }) {
  return (
    <span
      aria-hidden
      className={`inline-block rounded-full border-2 border-current border-t-transparent animate-spin ${small ? 'w-4 h-4' : 'w-6 h-6'}`}
    />
  );
}

export function EmptyState({ title, message }: { title: string; message?: ReactNode }) {
  return (
    <div className="text-center py-10 px-4">
      <p className="font-semibold text-secondary">{title}</p>
      {message && <p className="text-sm text-v2-text-subtitle mt-1">{message}</p>}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Something went wrong.';
  return (
    <div className="flex items-start gap-3 rounded-xl bg-red-50 text-v2-error-red p-4 text-sm">
      <AlertCircle className="w-5 h-5 shrink-0" />
      <div className="flex-1">
        <p>{message}</p>
        {onRetry && (
          <button onClick={onRetry} className="mt-2 font-semibold underline">
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
