import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, RefreshCw } from 'lucide-react';
import { useAuthContext } from '../../context/AuthContext';
import { useAccount } from '../../hooks/useAccount';
import { SectionLoader } from '../../components/ui/LoadingSpinner';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatCurrency } from '../../utils/currency';

export const BalancePage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuthContext();
  const { account, loading } = useAccount();

  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const dailyUsed =
    account?.dailyWithdrawalDate === today
      ? account.dailyWithdrawalUsed
      : 0;
  const dailyRemaining = (account?.dailyWithdrawalLimit ?? 20000) - dailyUsed;

  if (loading) return <SectionLoader message="Loading balance..." />;

  return (
    <div className="p-4 sm:p-6 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="page-title">Balance Inquiry</h1>
          <p className="page-subtitle">Your account details</p>
        </div>
      </div>

      {/* Main Balance Card */}
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white mb-4 shadow-xl">
        <p className="text-indigo-200 text-sm mb-1">Account Holder</p>
        <p className="text-xl font-bold mb-4">{userProfile?.name}</p>

        <p className="text-indigo-200 text-xs uppercase tracking-wide mb-1">
          Available Balance
        </p>
        <p className="text-5xl font-extrabold mb-4">
          {formatCurrency(account?.balance ?? 0)}
        </p>

        <div className="flex items-center justify-between text-sm">
          <div>
            <p className="text-indigo-200 text-xs mb-0.5">Account Number</p>
            <p className="font-mono font-semibold tracking-widest">
              {account?.accountNumber}
            </p>
          </div>
          <StatusBadge status={account?.status ?? 'active'} />
        </div>
      </div>

      {/* Details Cards */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="card">
          <div className="flex items-center gap-2 mb-2 text-gray-400">
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-medium">Date</span>
          </div>
          <p className="font-semibold text-gray-900 text-sm">
            {now.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="card">
          <div className="flex items-center gap-2 mb-2 text-gray-400">
            <Clock className="w-4 h-4" />
            <span className="text-xs font-medium">Time</span>
          </div>
          <p className="font-semibold text-gray-900 text-sm">
            {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Daily Withdrawal Summary */}
      <div className="card mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          Today's Withdrawal Summary
        </h3>
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Daily Limit</span>
            <span className="font-semibold">{formatCurrency(account?.dailyWithdrawalLimit ?? 20000)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Used Today</span>
            <span className="font-semibold text-red-600">{formatCurrency(dailyUsed)}</span>
          </div>
          <div className="flex justify-between text-sm border-t pt-2">
            <span className="text-gray-700 font-medium">Remaining</span>
            <span className="font-bold text-green-600">{formatCurrency(dailyRemaining)}</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-gray-100 rounded-full h-2 mt-1">
            <div
              className="bg-indigo-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(100, (dailyUsed / (account?.dailyWithdrawalLimit ?? 20000)) * 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Refresh note */}
      <div className="flex items-center gap-2 text-xs text-gray-400 justify-center">
        <RefreshCw className="w-3 h-3" />
        <span>Balance updates in real-time</span>
      </div>

      {/* Back button */}
      <button
        onClick={() => navigate('/dashboard')}
        className="btn-secondary w-full mt-4"
      >
        Back to Dashboard
      </button>
    </div>
  );
};
