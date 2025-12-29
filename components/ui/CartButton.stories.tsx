import type { Meta, StoryObj } from '@storybook/react';
import CartButton from './CartButton';

const meta: Meta<typeof CartButton> = {
  title: 'UI/CartButton',
  component: CartButton,
};

export default meta;

type Story = StoryObj<typeof CartButton>;

export const Default: Story = {
  args: { count: 4 },
};
