import React from 'react';
import { Transaction } from '../../types';

interface StatusBadgeProps {
  status: 'active' | 'disabled' | 'success' | 'failed';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const classes = {
    active: 'badge-active',
    success: 'badge-active',
    disabled: 'badge-disabled',
    failed: 'badge-disabled',
  };

  const labels = {
    active: 'Active',
    success: 'Success',
    disabled: 'Disabled',
    failed: 'Failed',
  };

  return (
    <span className={classes[status] || 'badge-pending'}>
      {labels[status] || status}
    </span>
  );
};

interface TransactionTypeBadgeProps {
  type: Transaction['type'];
}

export const TransactionTypeBadge: React.FC<TransactionTypeBadgeProps> = ({
  type,
}) => {
  const configs: Record<
    Transaction['type'],
    { label: string; className: string }
  > = {
    deposit: {
      label: 'Deposit',
      className:
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800',
    },
    withdrawal: {
      label: 'Withdrawal',
      className:
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800',
    },
    transfer_sent: {
      label: 'Transfer Out',
      className:
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800',
    },
    transfer_received: {
      label: 'Transfer In',
      className:
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800',
    },
    pin_change: {
      label: 'PIN Change',
      className:
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700',
    },
  };

  const config = configs[type];
  return <span className={config.className}>{config.label}</span>;
};
