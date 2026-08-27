import React from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowRightLeft,
  KeyRound,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { Transaction } from '../../types';
import { formatCurrency } from '../../utils/currency';
import { formatDate, formatTime } from '../../utils/date';
import { StatusBadge } from '../ui/StatusBadge';

interface TransactionRowProps {
  transaction: Transaction;
  onClick?: () => void;
}

const typeIcons: Record<Transaction['type'], React.ReactNode> = {
  deposit: <ArrowDownCircle className="w-5 h-5 text-green-600" />,
  withdrawal: <ArrowUpCircle className="w-5 h-5 text-red-600" />,
  transfer_sent: <TrendingDown className="w-5 h-5 text-orange-600" />,
  transfer_received: <TrendingUp className="w-5 h-5 text-blue-600" />,
  pin_change: <KeyRound className="w-5 h-5 text-gray-500" />,
};

const typeBgColors: Record<Transaction['type'], string> = {
  deposit: 'bg-green-50',
  withdrawal: 'bg-red-50',
  transfer_sent: 'bg-orange-50',
  transfer_received: 'bg-blue-50',
  pin_change: 'bg-gray-50',
};

const typeLabels: Record<Transaction['type'], string> = {
  deposit: 'Deposit',
  withdrawal: 'Withdrawal',
  transfer_sent: 'Transfer Sent',
  transfer_received: 'Transfer Received',
  pin_change: 'PIN Changed',
};

export const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  onClick,
}) => {
  const isCredit =
    transaction.type === 'deposit' || transaction.type === 'transfer_received';
  const showAmount = transaction.type !== 'pin_change';

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-4 p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:shadow-sm transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:bg-gray-50' : ''
      }`}
    >
      {/* Icon */}
      <div
        className={`w-11 h-11 rounded-xl ${typeBgColors[transaction.type]} flex items-center justify-center flex-shrink-0`}
      >
        {typeIcons[transaction.type]}
      </div>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <p className="font-semibold text-gray-900 text-sm">
            {typeLabels[transaction.type]}
          </p>
          <StatusBadge status={transaction.status} />
        </div>
        <p className="text-xs text-gray-500 truncate">{transaction.description}</p>
        {(transaction.recipientAccount || transaction.senderAccount) && (
          <p className="text-xs text-gray-400 mt-0.5">
            {transaction.recipientAccount
              ? `To: ****${transaction.recipientAccount.slice(-4)}`
              : `From: ****${transaction.senderAccount?.slice(-4)}`}
          </p>
        )}
      </div>

      {/* Amount + Date */}
      <div className="text-right flex-shrink-0">
        {showAmount && (
          <p
            className={`font-bold text-sm ${
              isCredit ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {isCredit ? '+' : '-'}
            {formatCurrency(transaction.amount)}
          </p>
        )}
        <p className="text-xs text-gray-400 mt-0.5">
          {formatDate(transaction.createdAt)}
        </p>
        <p className="text-xs text-gray-400">{formatTime(transaction.createdAt)}</p>
      </div>

      {/* Arrow indicator for clickable rows */}
      {onClick && (
        <ArrowRightLeft className="w-4 h-4 text-gray-300 flex-shrink-0 rotate-90" />
      )}
    </div>
  );
};
