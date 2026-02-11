import React from 'react';

interface HapticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  vibrationPattern?: number | number[];
}

const HapticButton: React.FC<HapticButtonProps> = ({ 
  children, 
  className = '', 
  variant = 'primary', 
  size = 'md',
  vibrationPattern = 50,
  onClick,
  ...props 
}) => {
  
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (navigator.vibrate) {
      navigator.vibrate(vibrationPattern);
    }
    onClick?.(e);
  };

  const baseClasses = "inline-flex items-center justify-center font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-xl";
  
  const variants = {
    primary: "bg-meat hover:bg-meat-light text-white shadow-lg shadow-meat/30",
    secondary: "bg-charcoal-lighter text-white hover:bg-neutral-700",
    outline: "border-2 border-neutral-700 text-neutral-300 hover:border-neutral-500 hover:text-white",
    ghost: "text-neutral-400 hover:text-white hover:bg-white/5",
    danger: "bg-red-900/50 text-red-200 border border-red-800 hover:bg-red-900/80",
    success: "bg-green-700 hover:bg-green-600 text-white shadow-lg shadow-green-900/20"
  };

  const sizes = {
    sm: "h-8 px-3 text-sm",
    md: "h-12 px-6 text-base",
    lg: "h-14 px-8 text-lg",
    xl: "h-20 px-8 text-xl w-full", // Great for Kitchen/POS
  };

  return (
    <button
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
      onClick={handleClick}
      {...props}
    >
      {children}
    </button>
  );
};

export default HapticButton;