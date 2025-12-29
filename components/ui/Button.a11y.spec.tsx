import React from 'react';
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import Button from './Button';

describe('Button accessibility', () => {
  it('is focusable and has role button', async () => {
    render(<Button>Click me</Button>);
    const user = userEvent.setup();
    const btn = screen.getByRole('button', { name: /click me/i });
    await user.tab();
    expect(btn).toHaveFocus();
  });

  it('activates on Enter key', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Press</Button>);
    const user = userEvent.setup();
    const btn = screen.getByRole('button', { name: /press/i });
    btn.focus();
    await user.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('activates on Space key', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Press</Button>);
    const user = userEvent.setup();
    const btn = screen.getByRole('button', { name: /press/i });
    btn.focus();
    // simulate a real space character which triggers click on native buttons
    await user.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('forwards aria-label and type attribute', () => {
    render(<Button aria-label="open menu" type="submit" />);
    const btn = screen.getByRole('button', { name: /open menu/i });
    expect(btn).toHaveAttribute('type', 'submit');
  });

  it('does not activate when disabled', async () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        Disabled
      </Button>
    );
    const user = userEvent.setup();
    const btn = screen.getByRole('button', { name: /disabled/i });
    btn.focus();
    await user.keyboard('{Enter}');
    await user.keyboard('{Space}');
    expect(onClick).not.toHaveBeenCalled();
  });
});
