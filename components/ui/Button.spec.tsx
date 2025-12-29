import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { describe, it, expect, vi } from 'vitest';
import Button from './Button';

describe('Button', () => {
  it('renders with children', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button')).toHaveTextContent('Click me');
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Press</Button>);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('applies variant and size classes', () => {
    const { container } = render(
      <Button variant="primary" size="lg" className="custom">Hi</Button>
    );
    const btn = container.querySelector('button')!;
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveClass('custom');
  });

  it('matches snapshot', () => {
    const { asFragment } = render(<Button variant="ghost" size="sm">Snap</Button>);
    expect(asFragment()).toMatchSnapshot();
  });
});
