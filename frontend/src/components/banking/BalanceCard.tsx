import React, { useState } from 'react';
import { Eye, EyeOff, Copy, CheckCircle, Shield } from 'lucide-react';
import { Account } from '../../types';
import { formatCurrency, maskAccountNumber } from '../../utils/currency';
import { StatusBadge } from '../ui/StatusBadge';

interface BalanceCardProps {
  account: Account;
  userName: string;
  dailyLimitRemaining?: number;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({
  account,
  userName,
  dailyLimitRemaining,
}) => {
  const [showBalance, setShowBalance] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(account.accountNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard not available
    }
  };

  return (
    <div className="relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700 rounded-2xl p-6 text-white shadow-xl overflow-hidden">
      {/* Decorative circles */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/5 rounded-full translate-y-1/2 -translate-x-1/3" />

      {/* Content */}
      <div className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-indigo-200 text-xs font-medium uppercase tracking-wide mb-1">
              Account Holder
            </p>
            <p className="text-xl font-bold">{userName}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <StatusBadge status={account.status} />
            <div className="flex items-center gap-1 mt-1">
              <Shield className="w-3.5 h-3.5 text-indigo-300" />
              <span className="text-xs text-indigo-300">Secured</span>
            </div>
          </div>
        </div>

        {/* Balance */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-indigo-200 text-xs font-medium uppercase tracking-wide">
              Available Balance
            </p>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="text-indigo-300 hover:text-white transition-colors"
              aria-label={showBalance ? 'Hide balance' : 'Show balance'}
            >
              {showBalance ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-4xl font-bold tracking-tight">
            {showBalance ? formatCurrency(account.balance) : '₹ ••••••••'}
          </p>
        </div>

        {/* Account Number */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-indigo-200 text-xs font-medium uppercase tracking-wide mb-0.5">
              Account Number
            </p>
            <p className="font-mono text-sm font-semibold tracking-widest">
              {maskAccountNumber(account.accountNumber)}
            </p>
          </div>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1 text-xs bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition-colors"
            title="Copy account number"
          >
            {copied ? (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy
              </>
            )}
          </button>
        </div>

        {/* Daily Limit */}
        {dailyLimitRemaining !== undefined && (
          <div className="mt-4 pt-4 border-t border-white/20">
            <div className="flex items-center justify-between text-xs">
              <span className="text-indigo-200">Today's Withdrawal Limit</span>
              <span className="font-semibold">
                {formatCurrency(dailyLimitRemaining)} remaining
              </span>
            </div>
            <div className="mt-2 w-full bg-white/20 rounded-full h-1.5">
              <div
                className="bg-white h-1.5 rounded-full transition-all"
                style={{
                  width: `${Math.max(
                    0,
                    Math.min(
                      100,
                      (dailyLimitRemaining / account.dailyWithdrawalLimit) * 100
                    )
                  )}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
