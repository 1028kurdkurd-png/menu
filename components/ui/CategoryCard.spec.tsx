import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CategoryCard from './CategoryCard';

test('renders CategoryCard and handles click', async () => {
  const handle = vi.fn();
  render(<CategoryCard title="Starters" onClick={handle} />);
  expect(screen.getByText('Starters')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button'));
  expect(handle).toHaveBeenCalled();
});
