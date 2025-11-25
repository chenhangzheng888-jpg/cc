import React from 'react';

export const Badge: React.FC<{ children: React.ReactNode; color?: 'green' | 'blue' | 'gray' }> = ({ children, color = 'gray' }) => {
  const colors = {
    green: "bg-emerald-900/50 text-emerald-400 border-emerald-700/50",
    blue: "bg-cyan-900/50 text-cyan-400 border-cyan-700/50",
    gray: "bg-slate-700 text-slate-300 border-slate-600",
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colors[color]}`}>
      {children}
    </span>
  );
};