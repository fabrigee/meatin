import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
  onClick?: () => void;
}

const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', hoverEffect = false, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl border border-white/5 
        bg-charcoal-light/60 backdrop-blur-md 
        ${hoverEffect ? 'hover:bg-charcoal-light/80 hover:border-white/10 cursor-pointer transition-colors duration-200' : ''}
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export default GlassCard;