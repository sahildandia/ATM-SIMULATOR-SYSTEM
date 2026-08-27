import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

import { useAccount } from '../../hooks/useAccount';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ReceiptModal } from '../../components/banking/ReceiptModal';
import { SectionLoader } from '../../components/ui/LoadingSpinner';
import { withdrawMoneyFn } from '../../services/functions';
import { formatCurrency } from '../../utils/currency';
import { WithdrawResult } from '../../types';

const QUICK_AMOUNTS = [500, 1000, 2000, 5000, 10000];

export const WithdrawPage: React.FC = () => {
  const navigate = useNavigate();
  const { account, loading } = useAccount();

  const [amount, setAmount] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [receiptData, setReceiptData] = useState<{
    transactionId: string;
    type: string;
    amount: number;
    newBalance: number;
    accountNumber: string;
    denominations: WithdrawResult['denominations'];
  } | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const dailyUsed =
    account?.dailyWithdrawalDate === today
      ? account.dailyWithdrawalUsed
      : 0;
  const dailyLimitRemaining = (account?.dailyWithdrawalLimit ?? 20000) - dailyUsed;

  const numAmount = parseFloat(amount);
  const isValidAmount =
    !isNaN(numAmount) &&
    numAmount > 0 &&
    numAmount % 100 === 0 &&
    numAmount >= 100 &&
    numAmount <= (account?.balance ?? 0) &&
    numAmount <= dailyLimitRemaining;

  const getAmountError = (): string => {
    if (!amount) return '';
    if (isNaN(numAmount) || numAmount <= 0) return 'Please enter a valid amount.';
    if (numAmount < 100) return 'Minimum withdrawal amount is ₹100.';
    if (numAmount % 100 !== 0) return 'Amount must be a multiple of ₹100.';
    if (numAmount > (account?.balance ?? 0))
      return `Insufficient balance. Available: ${formatCurrency(account?.balance ?? 0)}.`;
    if (numAmount > dailyLimitRemaining)
      return `Exceeds daily limit. Remaining today: ${formatCurrency(dailyLimitRemaining)}.`;
    return '';
  };

  const handleWithdraw = async () => {
    if (!account) return;
    setIsLoading(true);
    try {
      const result = await withdrawMoneyFn({ amount: numAmount });
      setReceiptData({
        transactionId: result.transactionId,
        type: 'withdrawal',
        amount: numAmount,
        newBalance: result.newBalance,
        accountNumber: account.accountNumber,
        denominations: result.denominations,
      });
      setConfirmOpen(false);
      setReceiptOpen(true);
      setAmount('');
      toast.success('Withdrawal successful!');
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

  const amountError = getAmountError();

  return (
    <div className="p-4 sm:p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="page-title">Withdraw Cash</h1>
          <p className="page-subtitle">From your account</p>
        </div>
      </div>

      {/* Account disabled warning */}
      {account?.status === 'disabled' && (
        <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-xl mb-4 text-red-700 text-sm">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          Your account is disabled. Please contact the administrator.
        </div>
      )}

      {/* Balance info */}
      <div className="card mb-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
              Available Balance
            </p>
            <p className="text-xl font-bold text-gray-900">
              {formatCurrency(account?.balance ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">
              Daily Limit Remaining
            </p>
            <p className="text-xl font-bold text-green-600">
              {formatCurrency(dailyLimitRemaining)}
            </p>
          </div>
        </div>
      </div>

      {/* Quick amounts */}
      <div className="card mb-4">
        <p className="label mb-3">Quick Amount</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {QUICK_AMOUNTS.map((qa) => (
            <button
              key={qa}
              onClick={() => {
                setAmount(String(qa));
                setError('');
              }}
              disabled={account?.status === 'disabled' || qa > (account?.balance ?? 0)}
              className={`py-2 px-3 rounded-lg text-sm font-semibold border transition-colors
                ${amount === String(qa)
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-gray-700 border-gray-200 hover:border-indigo-400 hover:bg-indigo-50 disabled:opacity-40 disabled:cursor-not-allowed'
                }`}
            >
              ₹{(qa / 1000).toFixed(0)}K
            </button>
          ))}
        </div>
      </div>

      {/* Custom amount */}
      <div className="card mb-6">
        <label className="label">Custom Amount (multiples of ₹100)</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium text-sm">
            ₹
          </span>
          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setError('');
            }}
            placeholder="Enter amount"
            min={100}
            step={100}
            disabled={account?.status === 'disabled'}
            className={`input-field pl-7 ${amountError ? 'border-red-400' : ''}`}
          />
        </div>
        {amountError && <p className="error-text mt-1.5">{amountError}</p>}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm mb-4">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Withdraw button */}
      <button
        onClick={() => {
          setError('');
          setConfirmOpen(true);
        }}
        disabled={!isValidAmount || account?.status === 'disabled'}
        className="btn-primary w-full py-3 text-base"
      >
        Withdraw {amount && !isNaN(numAmount) ? formatCurrency(numAmount) : ''}
      </button>

      {/* Confirm Dialog */}
      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleWithdraw}
        title="Confirm Withdrawal"
        variant="danger"
        confirmText="Withdraw Cash"
        isLoading={isLoading}
        message={
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Amount</span>
              <span className="font-bold text-red-600">
                {formatCurrency(numAmount || 0)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Account</span>
              <span className="font-mono font-medium">
                ****{account?.accountNumber.slice(-4)}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Balance After</span>
              <span className="font-semibold">
                {formatCurrency((account?.balance ?? 0) - (numAmount || 0))}
              </span>
            </div>
            <p className="text-xs text-gray-400 border-t pt-2 mt-2">
              Cash will be dispensed from the ATM. This action cannot be undone.
            </p>
          </div>
        }
      />

      {/* Receipt Modal */}
      <ReceiptModal
        isOpen={receiptOpen}
        onClose={() => {
          setReceiptOpen(false);
          navigate('/dashboard');
        }}
        receipt={
          receiptData
            ? {
                ...receiptData,
                description: 'ATM Withdrawal',
              }
            : null
        }
      />
    </div>
  );
};
