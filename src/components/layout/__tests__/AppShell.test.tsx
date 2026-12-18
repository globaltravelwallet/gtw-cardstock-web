import { render, screen } from '@testing-library/react';
import { NavList } from '../AppShell';

vi.mock('@tanstack/react-router', () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>
      {children}
    </a>
  ),
  useRouterState: () => '/ops/orders',
}));

describe('NavList', () => {
  it('shows only the pages for the role and marks the current one', () => {
    render(<NavList role="GTW_OPS" />);
    expect(screen.getByText('Orders').closest('a')).toHaveClass('bg-v2-golden-300');
    expect(screen.getByText('Overview').closest('a')).not.toHaveClass('bg-v2-golden-300');
  });
  it('gives location staff four pages', () => {
    render(<NavList role="LOCATION_STAFF" />);
    expect(screen.getAllByRole('link')).toHaveLength(4);
  });
});
