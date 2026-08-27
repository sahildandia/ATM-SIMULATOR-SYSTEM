import React from 'react';

interface QuickActionButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  colorClass?: string;
  disabled?: boolean;
}

export const QuickActionButton: React.FC<QuickActionButtonProps> = ({
  icon,
  label,
  onClick,
  colorClass = 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100',
  disabled = false,
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-xl border border-gray-100 
                  hover:shadow-md hover:border-gray-200 transition-all duration-200 w-full
                  disabled:opacity-50 disabled:cursor-not-allowed group`}
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${colorClass}`}
      >
        {icon}
      </div>
      <span className="text-xs font-semibold text-gray-700 text-center leading-tight">
        {label}
      </span>
    </button>
  );
};
