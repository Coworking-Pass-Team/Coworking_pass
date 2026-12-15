import React from 'react';

export interface BadgeProps {
  variant?: 'eucalyptus' | 'soot' | 'gold' | 'mist' | 'success' | 'warning' | 'danger' | 'info';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'eucalyptus',
  children,
  className = '',
}) => {
  const styles = {
    eucalyptus: 'bg-accent-soft text-eucalyptus-dark border-eucalyptus/40 backdrop-blur-md font-semibold shadow-2xs',
    gold: 'bg-brand-gold-soft text-brand-gold-dark border-brand-gold/60 backdrop-blur-md font-semibold shadow-2xs',
    soot: 'bg-soot text-brand-gold border-soot backdrop-blur-md font-semibold shadow-2xs',
    mist: 'bg-mist-light/90 text-soot border-mist/50 backdrop-blur-md font-medium',
    success: 'bg-emerald-100/90 text-emerald-900 border-emerald-200/90 backdrop-blur-md font-semibold shadow-2xs',
    warning: 'bg-amber-100/90 text-amber-900 border-amber-200/90 backdrop-blur-md font-semibold shadow-2xs',
    danger: 'bg-rose-100/90 text-rose-800 border-rose-200/90 backdrop-blur-md font-semibold shadow-2xs',
    info: 'bg-sky-100/90 text-sky-900 border-sky-200/90 backdrop-blur-md font-semibold shadow-2xs',
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border ${styles[variant]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
