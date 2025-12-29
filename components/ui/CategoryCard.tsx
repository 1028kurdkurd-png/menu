import React from 'react';

type Props = {
  title: string;
  img?: string;
  onClick?: () => void;
};

export default function CategoryCard({ title, img, onClick }: Props) {
  return (
    <div role="button" onClick={onClick} className="p-3 rounded shadow-sm hover:shadow-md cursor-pointer">
      {img ? <img src={img} alt={title} className="w-full h-32 object-cover rounded" /> : <div className="w-full h-32 bg-gray-100 rounded" />}
      <h3 className="mt-2 text-center">{title}</h3>
    </div>
  );
}
