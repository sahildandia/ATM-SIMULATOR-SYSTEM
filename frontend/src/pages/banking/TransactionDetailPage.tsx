import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowDownCircle, ArrowUpCircle, ArrowRightLeft,
  KeyRound, TrendingDown, TrendingUp, Printer,
} from 'lucide-react';
import { getTransaction } from '../../firebase/firestore';
import { Transaction } from '../../types';
import { formatCurrency } from '../../utils/currency';
import {  formatDate, formatTime, formatTxId } from '../../utils/date';
import { StatusBadge, TransactionTypeBadge } from '../../components/ui/StatusBadge';
import { SectionLoader } from '../../components/ui/LoadingSpinner';

const typeIcons: Record<Transaction['type'], React.ReactNode> = {
  deposit: <ArrowDownCircle className="w-10 h-10 text-green-600" />,
  withdrawal: <ArrowUpCircle className="w-10 h-10 text-red-600" />,
  transfer_sent: <TrendingDown className="w-10 h-10 text-orange-600" />,
  transfer_received: <TrendingUp className="w-10 h-10 text-blue-600" />,
  pin_change: <KeyRound className="w-10 h-10 text-gray-500" />,
};

const typeBg: Record<Transaction['type'], string> = {
  deposit: 'bg-green-50',
  withdrawal: 'bg-red-50',
  transfer_sent: 'bg-orange-50',
  transfer_received: 'bg-blue-50',
  pin_change: 'bg-gray-50',
};

export const TransactionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    getTransaction(id).then((tx) => {
      if (tx) setTransaction(tx);
      else setNotFound(true);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <SectionLoader message="Loading transaction..." />;

  if (notFound || !transaction) {
    return (
      <div className="p-6 text-center">
        <p className="text-gray-500 mb-4">Transaction not found.</p>
        <button onClick={() => navigate('/statement')} className="btn-secondary">
          Back to Statement
        </button>
      </div>
    );
  }

  const isCredit =
    transaction.type === 'deposit' || transaction.type === 'transfer_received';
  const showAmount = transaction.type !== 'pin_change';

  return (
    <div className="p-4 sm:p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="page-title">Transaction Details</h1>
          <p className="page-subtitle font-mono text-xs">{formatTxId(transaction.id)}</p>
        </div>
      </div>

      {/* Type + Amount Card */}
      <div className="card text-center mb-4">
        <div className={`w-20 h-20 ${typeBg[transaction.type]} rounded-full flex items-center justify-center mx-auto mb-4`}>
          {typeIcons[transaction.type]}
        </div>
        <TransactionTypeBadge type={transaction.type} />
        {showAmount && (
          <p className={`text-4xl font-extrabold mt-3 ${isCredit ? 'text-green-600' : 'text-red-600'}`}>
            {isCredit ? '+' : '-'}{formatCurrency(transaction.amount)}
          </p>
        )}
        <div className="flex items-center justify-center gap-2 mt-2">
          <StatusBadge status={transaction.status} />
        </div>
      </div>

      {/* Details */}
      <div className="card mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-4">Transaction Info</h3>
        <div className="space-y-3">
          <DetailRow label="Transaction ID" value={transaction.id} mono />
          <DetailRow label="Date" value={formatDate(transaction.createdAt)} />
          <DetailRow label="Time" value={formatTime(transaction.createdAt)} />
          <DetailRow label="Account" value={transaction.accountNumber} mono />
          {transaction.recipientAccount && (
            <DetailRow label="To Account" value={transaction.recipientAccount} mono />
          )}
          {transaction.senderAccount && (
            <DetailRow label="From Account" value={transaction.senderAccount} mono />
          )}
          <DetailRow label="Description" value={transaction.description} />
          {showAmount && (
            <DetailRow label="Balance After" value={formatCurrency(transaction.balanceAfter)} />
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={() => navigate('/statement')}
          className="btn-secondary flex-1"
        >
          <ArrowRightLeft className="w-4 h-4" />
          Statement
        </button>
        <button
          onClick={() => window.print()}
          className="btn-primary flex-1"
        >
          <Printer className="w-4 h-4" />
          Print Receipt
        </button>
      </div>
    </div>
  );
};

const DetailRow: React.FC<{ label: string; value: string; mono?: boolean }> = ({
  label, value, mono = false,
}) => (
  <div className="flex justify-between gap-4 py-1 border-b border-gray-50 last:border-0">
    <span className="text-gray-500 text-sm flex-shrink-0">{label}</span>
    <span className={`text-gray-900 text-sm font-medium text-right break-all ${mono ? 'font-mono text-xs' : ''}`}>
      {value}
    </span>
  </div>
);
