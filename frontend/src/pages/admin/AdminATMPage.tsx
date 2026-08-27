import React from 'react';

export const AdminATMPage: React.FC = () => {
  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">ATM Management</h1>
          <p className="page-subtitle">Manage ATM cash levels and denominations</p>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <p className="text-gray-500">ATM Management interface coming soon...</p>
      </div>
    </div>
  );
};
