import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CartButton from './CartButton';

test('renders CartButton with count and handles click', async () => {
  const handle = vi.fn();
  render(<CartButton count={3} onClick={handle} />);
  expect(screen.getByText('3')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button'));
  expect(handle).toHaveBeenCalled();
});
