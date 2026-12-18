import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentType } from 'react';
import { Route } from '@/routes/_app/ops/new-order';

const mutate = vi.fn();
vi.mock('@tanstack/react-router', async importOriginal => ({
  ...(await importOriginal<typeof import('@tanstack/react-router')>()),
  createFileRoute: () => (config: object) => ({ options: config, useSearch: () => ({ alertIds: '10,11,20' }) }),
  useNavigate: () => vi.fn(),
}));
vi.mock('@/components/ui/Toast', () => ({ useToast: () => vi.fn() }));
vi.mock('@/lib/queries', () => ({
  useCreateOrder: () => ({ mutate }),
  useLocations: () => ({
    data: [1, 2, 3].map(id => ({ id, active: true, type: 'BRANCH', name: 'Branch ' + id })),
  }),
  draftFromAlerts: async () => ({
    alertsByLocation: { 1: [10, 11], 2: [20] },
    allocations: [{ locationId: 1, quantity: 100 }, { locationId: 2, quantity: 50 }],
  }),
}));

it('removing a destination leaves its alerts out of the order request', async () => {
  const Page = Route.options.component as ComponentType & { preload?: () => Promise<void> };
  await Page.preload?.();
  render(<Page />);
  const remove = await screen.findAllByRole('button', { name: 'Remove destination' });
  await userEvent.click(remove[1]);
  await userEvent.click(screen.getByRole('button', { name: 'Create order' }));
  expect(mutate).toHaveBeenCalledWith(
    expect.objectContaining({ allocations: [{ locationId: 1, quantity: 100 }], alertIds: [10, 11] }),
    expect.anything()
  );
  await userEvent.selectOptions(screen.getByLabelText('Destination'), '3');
  expect(screen.getByRole('button', { name: 'Create order' })).toBeDisabled();
});
