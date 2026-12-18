import { Link, useNavigate, useRouterState, type LinkProps } from '@tanstack/react-router';
import { LogOut, Menu, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from '@/components/ui/Logo';
import { NAV } from '@/lib/roles';
import { ROLE_LABEL } from '@/lib/format';
import { clearSession, getSession } from '@/lib/session';
import type { Role } from '@/lib/types';

export function NavList({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const items = NAV[role];
  // The longest matching prefix wins, so /ops does not light up on /ops/orders.
  const active = items
    .filter(i => pathname === i.to || pathname.startsWith(`${i.to}/`))
    .sort((a, b) => b.to.length - a.to.length)[0]?.to;
  return (
    <nav className="space-y-1 px-4 pt-4">
      {items.map(item => (
        <Link
          key={item.to}
          // NAV paths are plain strings; every one is a real route by Task 9.
          to={item.to as LinkProps['to']}
          onClick={onNavigate}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
            item.to === active ? 'bg-v2-golden-300 text-secondary' : 'text-white/80 hover:bg-white/5'
          }`}
        >
          <item.icon className="w-5 h-5" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const session = getSession();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  if (!session) return null;
  const { user } = session;

  const signOut = () => {
    clearSession();
    navigate({ to: '/login' });
  };

  const sidebar = (
    <aside className="bg-v2-sidebar-bg text-white flex flex-col h-full w-64">
      <div className="flex items-center justify-between px-4 py-4">
        {/* Same treatment as gtw-web-app's dark sidebar. */}
        <Logo parentClassName="mb-0!" className="w-auto! h-7 brightness-0 invert" />
        <button aria-label="Close menu" className="md:hidden w-9 h-9 rounded-full bg-white/10 flex items-center justify-center" onClick={() => setOpen(false)}>
          <X className="w-4 h-4" />
        </button>
      </div>
      <NavList role={user.role} onNavigate={() => setOpen(false)} />
      <div className="flex-1" />
      <div className="px-4 py-4 border-t border-white/10">
        <p className="text-sm font-semibold truncate">{user.name}</p>
        <p className="text-xs text-white/50 truncate">{ROLE_LABEL[user.role]}</p>
        <button onClick={signOut} className="mt-3 flex items-center gap-2 text-sm text-white/80 hover:text-white">
          <LogOut className="w-4 h-4" /> Sign out
        </button>
      </div>
    </aside>
  );

  return (
    <div className="h-full flex flex-col md:flex-row">
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-v2-border-200">
        <button aria-label="Open menu" onClick={() => setOpen(true)}>
          <Menu className="w-6 h-6" />
        </button>
        <Logo parentClassName="mb-0" className="h-6 w-auto" />
        <span className="w-6" />
      </header>
      <div className="hidden md:block shrink-0">{sidebar}</div>
      {open && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {sidebar}
          <button aria-label="Close menu" className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 py-6 md:px-8 md:py-8">{children}</div>
      </main>
    </div>
  );
}
