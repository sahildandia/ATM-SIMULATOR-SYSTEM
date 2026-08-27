import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4 border-2',
  md: 'w-8 h-8 border-3',
  lg: 'w-12 h-12 border-4',
};

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  className = '',
}) => {
  return (
    <div
      className={`${sizeClasses[size]} rounded-full border-gray-200 border-t-indigo-600 animate-spin ${className}`}
      role="status"
      aria-label="Loading..."
    />
  );
};

/** Full-page centered loading overlay */
export const FullPageLoader: React.FC<{ message?: string }> = ({
  message = 'Loading...',
}) => {
  return (
    <div className="fixed inset-0 bg-gray-50 flex flex-col items-center justify-center z-50">
      <LoadingSpinner size="lg" />
      <p className="mt-4 text-gray-500 text-sm font-medium">{message}</p>
    </div>
  );
};

/** Inline centered loader for cards/sections */
export const SectionLoader: React.FC<{ message?: string }> = ({
  message,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3">
      <LoadingSpinner size="md" />
      {message && <p className="text-gray-400 text-sm">{message}</p>}
    </div>
  );
};
