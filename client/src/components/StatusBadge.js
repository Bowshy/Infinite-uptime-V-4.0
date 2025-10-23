import React from 'react';

const StatusBadge = ({ status, children }) => {
  const getStatusClasses = (status) => {
    switch (status?.toLowerCase()) {
      case 'draft':
        return 'status-draft';
      case 'pushed':
        return 'status-pushed';
      case 'inactive':
        return 'status-inactive';
      case 'pending push':
        return 'status-pending';
      case 'active':
        return 'status-badge bg-green-100 text-green-800';
      case 'cancelled':
        return 'status-badge bg-red-100 text-red-800';
      default:
        return 'status-badge bg-gray-100 text-gray-800';
    }
  };

  return (
    <span className={getStatusClasses(status)}>
      {children || status}
    </span>
  );
};

export default StatusBadge;


