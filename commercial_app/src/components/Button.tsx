import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost' | 'gold';
  children: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  variant = 'primary', 
  children, 
  className = '', 
  fullWidth = false,
  ...props 
}) => {
  const baseStyles = "px-8 py-3 transition-all duration-300 ease-out font-sans uppercase tracking-widest text-xs font-bold";
  const widthStyle = fullWidth ? "w-full" : "";
  
  const variants = {
    primary: "bg-navy-900 text-white hover:bg-navy-800 hover:shadow-lg",
    outline: "border border-navy-900 text-navy-900 hover:bg-navy-900 hover:text-white",
    ghost: "text-navy-900 hover:text-gold-600 underline-offset-4 hover:underline",
    gold: "bg-gradient-to-r from-gold-400 to-gold-600 text-white hover:shadow-xl shadow-gold-400/30 transform hover:-translate-y-0.5"
  };

  return (
    <button 
      className={`${baseStyles} ${variants[variant]} ${widthStyle} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};