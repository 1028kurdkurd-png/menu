import type { Meta, StoryObj } from '@storybook/react';
import ItemCard from './ItemCard';

const meta: Meta<typeof ItemCard> = {
  title: 'UI/ItemCard',
  component: ItemCard,
};

export default meta;

type Story = StoryObj<typeof ItemCard>;

export const Default: Story = {
  args: { name: 'Pizza', price: 9.5 },
};
