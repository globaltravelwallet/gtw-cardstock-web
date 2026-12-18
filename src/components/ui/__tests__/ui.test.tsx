import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';
import { TextField } from '../Fields';
import { StatusPill } from '../StatusPill';
import { ToastProvider, useToast } from '../Toast';
import { Pagination } from '../Pagination';

describe('ui kit', () => {
  it('disables a loading button', () => {
    render(<Button loading>Save</Button>);
    expect(screen.getByRole('button', { name: /save/i })).toBeDisabled();
  });
  it('links a field label and shows its error', () => {
    render(<TextField label="Email" error="Enter your email" />);
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Enter your email')).toBeInTheDocument();
  });
  it('labels batch statuses', () => {
    render(<StatusPill status="IN_TRANSIT" />);
    expect(screen.getByText('In transit')).toBeInTheDocument();
  });
  it('shows a toast', async () => {
    function Trigger() {
      const toast = useToast();
      return <button onClick={() => toast({ tone: 'success', title: 'Saved' })}>go</button>;
    }
    render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>
    );
    await userEvent.click(screen.getByText('go'));
    expect(screen.getByRole('status')).toHaveTextContent('Saved');
  });
  it('pages forward', async () => {
    const onPage = vi.fn();
    render(<Pagination page={1} limit={20} total={45} onPage={onPage} />);
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Next page' }));
    expect(onPage).toHaveBeenCalledWith(2);
  });
});
