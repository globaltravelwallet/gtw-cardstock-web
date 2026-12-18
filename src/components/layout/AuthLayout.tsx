import type { ReactNode } from 'react';
import { Logo } from '@/components/ui/Logo';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-full bg-v2-auth-bg font-inter">
      <header className="bg-white border-b border-v2-border-200">
        <div className="flex justify-center items-center h-16">
          <Logo parentClassName="mb-0!" className="w-auto! h-10" />
        </div>
      </header>
      <main className="flex justify-center px-6 py-10 md:py-16">
        <div className="w-full max-w-110 bg-white rounded-2xl p-6 md:p-8">{children}</div>
      </main>
      <p className="text-center text-xs text-v2-text-subtitle pb-8">GTW Card Stock · Zenith Bank Ghana</p>
    </div>
  );
}
