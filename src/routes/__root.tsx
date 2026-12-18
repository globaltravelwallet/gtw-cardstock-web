import { createRootRoute, Link, Outlet } from '@tanstack/react-router';
import { ToastProvider } from '@/components/ui/Toast';
import { AuthLayout } from '@/components/layout/AuthLayout';

export const Route = createRootRoute({
  component: () => (
    <ToastProvider>
      <Outlet />
    </ToastProvider>
  ),
  notFoundComponent: () => (
    <AuthLayout>
      <h1 className="text-xl font-bold mb-2">Page not found</h1>
      <Link to="/" className="text-sm font-medium text-blue-800">
        Go to your home page
      </Link>
    </AuthLayout>
  ),
});
