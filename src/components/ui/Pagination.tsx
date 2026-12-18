import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ page, limit, total, onPage }: { page: number; limit: number; total: number; onPage: (p: number) => void }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  if (pages <= 1) return null;
  const btn = 'w-9 h-9 rounded-full border border-v2-border-300 flex items-center justify-center disabled:opacity-40';
  return (
    <div className="flex items-center justify-end gap-3 mt-4 text-sm">
      <button aria-label="Previous page" className={btn} disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <ChevronLeft className="w-4 h-4" />
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button aria-label="Next page" className={btn} disabled={page >= pages} onClick={() => onPage(page + 1)}>
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
