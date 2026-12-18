import { render } from '@testing-library/react';
import { Logo } from '@/components/ui/Logo';

it('renders the GTW logo', () => {
  const { container } = render(<Logo />);
  expect(container.querySelector('svg')).toBeInTheDocument();
});
