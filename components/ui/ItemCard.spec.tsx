import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ItemCard from './ItemCard';

test('renders ItemCard and Add button works', async () => {
  const handle = vi.fn();
  render(<ItemCard name="Pizza" price={9.5} onAdd={handle} />);
  expect(screen.getByText('Pizza')).toBeInTheDocument();
  expect(screen.getByText('$9.50')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: /Add Pizza/i }));
  expect(handle).toHaveBeenCalled();
});
