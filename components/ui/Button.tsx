import React from 'react';

type Variant = 'primary' | 'ghost' | 'icon';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-primary text-accent border border-transparent hover:brightness-95 focus-visible:ring-2 focus-visible:ring-accent/30',
  ghost: 'bg-transparent text-primary hover:bg-primary/5',
  icon: 'bg-white text-primary shadow-sm'
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-2 py-1 text-sm rounded-md',
  md: 'px-3 py-2 text-base rounded-lg',
  lg: 'px-4 py-3 text-lg rounded-xl'
};

const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', className = '', children, ...rest }) => {
  const base = 'inline-flex items-center justify-center font-black transition-transform active:scale-95 focus:outline-none';
  return (
    <button className={`${base} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
};

export default Button;
