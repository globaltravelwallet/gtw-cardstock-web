import { createFileRoute } from '@tanstack/react-router';
import { Logo } from '@/components/ui/Logo';

export const Route = createFileRoute('/')({
  component: () => (
    <div className="min-h-full bg-v2-auth-bg flex items-center justify-center">
      <Logo />
    </div>
  ),
});
