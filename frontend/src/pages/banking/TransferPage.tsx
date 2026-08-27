import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAccount } from '../../hooks/useAccount';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ReceiptModal } from '../../components/banking/ReceiptModal';
import { SectionLoader } from '../../components/ui/LoadingSpinner';
import { transferMoneyFn } from '../../services/functions';
import { formatCurrency } from '../../utils/currency';
import { validateAccountNumber } from '../../utils/validators';

export const TransferPage: React.FC = () => {
  const navigate = useNavigate();
  const { account, loading } = useAccount();

  const [recipientAccount, setRecipientAccount] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [receiptData, setReceiptData] = useState<{
    transactionId: string; type: string; amount: number;
    newBalance: number; accountNumber: string;
    recipientAccount: string; description: string;
  } | null>(null);

  const numAmount = parseFloat(amount);

  const recipientError = (): string => {
    if (!recipientAccount) return '';
    if (!validateAccountNumber(recipientAccount)) return 'Account number must be exactly 10 digits.';
    if (recipientAccount === account?.accountNumber) return 'You cannot transfer to your own account.';
    return '';
  };

  const amountError = (): string => {
    if (!amount) return '';
    if (isNaN(numAmount) || numAmount <= 0) return 'Please enter a valid amount.';
    if (numAmount < 1) return 'Minimum transfer amount is ₹1.';
    if (numAmount > 50000) return 'Maximum single transfer is ₹50,000.';
    if (numAmount > (account?.balance ?? 0))
      return `Insufficient balance. Available: ${formatCurrency(account?.balance ?? 0)}.`;
    return '';
  };

  const isValid =
    validateAccountNumber(recipientAccount) &&
    recipientAccount !== account?.accountNumber &&
    !isNaN(numAmount) && numAmount > 0 && numAmount <= 50000 &&
    numAmount <= (account?.balance ?? 0);

  const handleTransfer = async () => {
    if (!account) return;
    setIsLoading(true);
    try {
      const result = await transferMoneyFn({
        recipientAccountNumber: recipientAccount,
        amount: numAmount,
        description: description.trim() || 'Money Transfer',
      });
      setReceiptData({
        transactionId: result.transactionId,
        type: 'transfer_sent',
        amount: numAmount,
        newBalance: result.newBalance,
        accountNumber: account.accountNumber,
        recipientAccount,
        description: description.trim() || 'Money Transfer',
      });
      setConfirmOpen(false);
      setReceiptOpen(true);
      setAmount('');
      setRecipientAccount('');
      setDescription('');
      toast.success('Transfer successful!');
    } catch (err: unknown) {
      setConfirmOpen(false);
      if (err instanceof Error) {
        setError(err.message);
        toast.error(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) return <SectionLoader message="Loading account..." />;

  const recipErr = recipientError();
  const amtErr = amountError();

  return (
    <div className="p-4 sm:p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="page-title">Transfer Money</h1>
          <p className="page-subtitle">Send to any account</p>
        </div>
      </div>

      {/* Account disabled */}
      {account?.status === 'disabled' && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-4 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          Your account is disabled. Please contact the administrator.
        </div>
      )}

      {/* Balance */}
      <div className="card mb-4">
        <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Available Balance</p>
        <p className="text-2xl font-bold text-gray-900">{formatCurrency(account?.balance ?? 0)}</p>
      </div>

      {/* Transfer Form */}
      <div className="card mb-6 space-y-4">
        {/* Recipient */}
        <div>
          <label className="label">Recipient Account Number</label>
          <input
            type="text"
            inputMode="numeric"
            value={recipientAccount}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 10);
              setRecipientAccount(val);
              setError('');
            }}
            placeholder="10-digit account number"
            maxLength={10}
            className={`input-field font-mono tracking-widest ${recipErr ? 'border-red-400' : ''}`}
          />
          {recipErr && <p className="error-text mt-1.5">{recipErr}</p>}
          {recipientAccount && recipientAccount !== account?.accountNumber && validateAccountNumber(recipientAccount) && (
            <p className="text-green-600 text-xs mt-1 flex items-center gap-1">
              ✓ Valid account number format
            </p>
          )}
        </div>

        {/* Amount */}
        <div>
          <label className="label">Amount</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">₹</span>
            <input
              type="number"
              value={amount}
              onChange={(e) => { setAmount(e.target.value); setError(''); }}
              placeholder="Enter amount"
              min={1}
              max={50000}
              className={`input-field pl-7 ${amtErr ? 'border-red-400' : ''}`}
            />
          </div>
          {amtErr && <p className="error-text mt-1.5">{amtErr}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="label">Description (optional)</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Rent, Payment..."
            maxLength={100}
            className="input-field"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm mb-4">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <button
        onClick={() => { setError(''); setConfirmOpen(true); }}
        disabled={!isValid || account?.status === 'disabled'}
        className="btn-primary w-full py-3 text-base"
      >
        Transfer {amount && !isNaN(numAmount) ? formatCurrency(numAmount) : ''}
      </button>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleTransfer}
        title="Confirm Transfer"
        confirmText="Confirm Transfer"
        isLoading={isLoading}
        message={
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">To Account</span>
              <span className="font-mono font-medium">****{recipientAccount.slice(-4)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-red-600">-{formatCurrency(numAmount || 0)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Balance After</span>
              <span className="font-semibold">{formatCurrency((account?.balance ?? 0) - (numAmount || 0))}</span>
            </div>
            {description && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Description</span>
                <span className="font-medium">{description}</span>
              </div>
            )}
            <p className="text-xs text-gray-400 border-t pt-2 mt-2">
              Money will be instantly credited to the recipient's account.
            </p>
          </div>
        }
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={receiptOpen}
        onClose={() => { setReceiptOpen(false); navigate('/dashboard'); }}
        receipt={receiptData}
      />
    </div>
  );
};
