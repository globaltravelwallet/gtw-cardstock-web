import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EodForm } from '../EodForm';
import { ReceiveForm } from '../ReceiveForm';
import type { BatchView } from '@/lib/types';

const batch: BatchView = {
  id: 1,
  batchNumber: 'GH0001-01',
  orderId: 1,
  productCode: 'GTW_GH_PHYSICAL',
  quantity: 100,
  status: 'IN_COUNTRY',
  inCountrySkipped: false,
  earlyReceiptApproved: false,
  receivedQuantity: null,
  receivedAt: null,
  discrepancyNote: null,
  discrepancyResolution: null,
  discrepancyResolvedAt: null,
  location: { id: 1, code: 'ZB-GH-ACC01', name: 'Accra Main' },
  shipmentNumber: 'SID-1001',
};

describe('ReceiveForm', () => {
  it('confirms the labelled quantity as is', async () => {
    const onSubmit = vi.fn();
    render(<ReceiveForm batch={batch} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole('button', { name: 'Confirm receipt' }));
    expect(onSubmit).toHaveBeenCalledWith({ receivedQuantity: 100, discrepancyNote: undefined });
  });
  it('requires a note when the count differs', async () => {
    const onSubmit = vi.fn();
    render(<ReceiveForm batch={batch} onSubmit={onSubmit} />);
    const count = screen.getByLabelText('Cards received');
    await userEvent.clear(count);
    await userEvent.type(count, '98');
    expect(screen.getByRole('button', { name: 'Confirm receipt' })).toBeDisabled();
    await userEvent.type(screen.getByLabelText('What is different?'), '2 cards damaged');
    await userEvent.click(screen.getByRole('button', { name: 'Confirm receipt' }));
    expect(onSubmit).toHaveBeenCalledWith({ receivedQuantity: 98, discrepancyNote: '2 cards damaged' });
  });
});

describe('EodForm', () => {
  it('needs a closing count', async () => {
    const onSubmit = vi.fn();
    render(<EodForm initial={null} onSubmit={onSubmit} />);
    expect(screen.getByRole('button', { name: 'Submit count' })).toBeDisabled();
    await userEvent.type(screen.getByLabelText('Cards in stock at close of business'), '120');
    await userEvent.click(screen.getByRole('button', { name: 'Submit count' }));
    expect(onSubmit).toHaveBeenCalledWith({ closingCount: 120, issuedToday: undefined, damaged: undefined });
  });
  it('prefills and updates today’s count', async () => {
    const onSubmit = vi.fn();
    render(<EodForm initial={{ reportDate: '2026-12-21', closingCount: 80, issuedToday: 5, damaged: null, submittedAt: '2026-12-21T18:00:00Z' }} onSubmit={onSubmit} />);
    expect(screen.getByText(/Later receipts are added automatically/)).toBeInTheDocument();
    expect(screen.getByLabelText('Cards in stock at close of business')).toHaveValue('80');
    await userEvent.click(screen.getByRole('button', { name: 'Update count' }));
    expect(onSubmit).toHaveBeenCalledWith({ closingCount: 80, issuedToday: 5, damaged: undefined });
  });
});
