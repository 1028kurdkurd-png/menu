import React from 'react';
import Button from './Button';
import { ShoppingCart } from 'lucide-react';

type Props = {
  count?: number;
  onClick?: () => void;
  'aria-label'?: string;
};

export default function CartButton({ count = 0, onClick, 'aria-label': ariaLabel = 'Cart' }: Props) {
  return (
    <Button variant="primary" size="sm" aria-label={ariaLabel} onClick={onClick}>
      <div className="flex items-center gap-2">
        <ShoppingCart aria-hidden />
        <span>{count}</span>
      </div>
    </Button>
  );
}
