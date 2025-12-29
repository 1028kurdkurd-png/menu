import React from 'react';

type Props = {
  name: string;
  price?: number;
  img?: string;
  onAdd?: () => void;
};

export default function ItemCard({ name, price, img, onAdd }: Props) {
  return (
    <div className="p-3 rounded shadow-sm">
      {img ? <img src={img} alt={name} className="w-full h-36 object-cover rounded" /> : <div className="w-full h-36 bg-gray-100 rounded" />}
      <div className="mt-2 flex justify-between items-center">
        <div>
          <h4>{name}</h4>
          {price != null && <div className="text-sm text-gray-600">${price.toFixed(2)}</div>}
        </div>
        <button onClick={onAdd} aria-label={`Add ${name}`} className="px-3 py-1 rounded bg-blue-600 text-white">Add</button>
      </div>
    </div>
  );
}
