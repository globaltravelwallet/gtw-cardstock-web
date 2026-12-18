import { CheckCircle2, Info, XCircle } from 'lucide-react';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

type Tone = 'success' | 'error' | 'info';
interface ToastInput {
  tone: Tone;
  title: string;
  message?: string;
}
interface ToastItem extends ToastInput {
  id: number;
}

const ToastContext = createContext<(t: ToastInput) => void>(() => undefined);
const ICON = { success: CheckCircle2, error: XCircle, info: Info };
const COLOR = { success: 'text-v2-success-green', error: 'text-v2-error-red', info: 'text-alt-primary' };

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((t: ToastInput) => {
    const id = Date.now() + Math.random();
    setItems(list => [...list, { ...t, id }]);
    setTimeout(() => setItems(list => list.filter(i => i.id !== id)), 5000);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div role="status" aria-live="polite" className="fixed top-4 right-4 z-50 space-y-2 w-[min(92vw,360px)]">
        {items.map(t => {
          const Icon = ICON[t.tone];
          return (
            <div key={t.id} className="flex gap-3 bg-white rounded-2xl shadow-cardShadow border border-v2-border-200 p-4">
              <Icon className={`w-5 h-5 shrink-0 ${COLOR[t.tone]}`} />
              <div>
                <p className="text-sm font-semibold">{t.title}</p>
                {t.message && <p className="text-sm text-v2-text-subtitle mt-0.5">{t.message}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// The hook belongs with its provider; fast refresh falls back to a full reload for this file.
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
