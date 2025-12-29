import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import Button from './Button';

describe('Button accessibility', () => {
  test('is focusable and has role button', async () => {
    const user = userEvent.setup();
    render(<Button>Click me</Button>);

    const btn = screen.getByRole('button', { name: /click me/i });
    await user.tab();
    expect(btn).toHaveFocus();
  });

  test('activates on Enter key', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Press</Button>);

    const btn = screen.getByRole('button', { name: /press/i });
    btn.focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('activates on Space key', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick}>Press</Button>);

    const btn = screen.getByRole('button', { name: /press/i });
    btn.focus();
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('forwards aria-label and type attribute', () => {
    render(<Button aria-label="open menu" type="submit" />);
    const btn = screen.getByRole('button', { name: /open menu/i });
    expect(btn).toHaveAttribute('type', 'submit');
  });

  test('does not activate when disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<Button onClick={onClick} disabled>Disabled</Button>);

    const btn = screen.getByRole('button', { name: /disabled/i });
    expect(btn).toBeDisabled();

    btn.focus();
    await user.keyboard('{Enter}');
    await user.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
  });
});

