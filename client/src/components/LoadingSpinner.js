import React from 'react';

const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const getSizeClasses = (size) => {
    switch (size) {
      case 'sm':
        return 'h-4 w-4';
      case 'lg':
        return 'h-8 w-8';
      case 'xl':
        return 'h-12 w-12';
      default:
        return 'h-6 w-6';
    }
  };

  return (
    <div className={`animate-spin rounded-full border-2 border-gray-300 border-t-primary-600 ${getSizeClasses(size)} ${className}`} />
  );
};

export default LoadingSpinner;


