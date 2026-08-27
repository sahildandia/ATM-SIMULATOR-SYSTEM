import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpCircle,
  ArrowDownCircle,
  ArrowRightLeft,
  Wallet,
  FileText,
  KeyRound,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useAuthContext } from '../context/AuthContext';
import { useAccount } from '../hooks/useAccount';
import { useTransactions } from '../hooks/useTransactions';
import { BalanceCard } from '../components/banking/BalanceCard';
import { QuickActionButton } from '../components/banking/QuickActionButton';
import { TransactionRow } from '../components/banking/TransactionRow';
import { EmptyState } from '../components/ui/EmptyState';
import { SectionLoader } from '../components/ui/LoadingSpinner';

const quickActions = [
  {
    to: '/withdraw',
    icon: <ArrowUpCircle size={22} />,
    label: 'Withdraw',
    colorClass: 'text-red-600 bg-red-50 hover:bg-red-100',
  },
  {
    to: '/deposit',
    icon: <ArrowDownCircle size={22} />,
    label: 'Deposit',
    colorClass: 'text-green-600 bg-green-50 hover:bg-green-100',
  },
  {
    to: '/transfer',
    icon: <ArrowRightLeft size={22} />,
    label: 'Transfer',
    colorClass: 'text-blue-600 bg-blue-50 hover:bg-blue-100',
  },
  {
    to: '/balance',
    icon: <Wallet size={22} />,
    label: 'Balance',
    colorClass: 'text-purple-600 bg-purple-50 hover:bg-purple-100',
  },
  {
    to: '/statement',
    icon: <FileText size={22} />,
    label: 'Statement',
    colorClass: 'text-orange-600 bg-orange-50 hover:bg-orange-100',
  },
  {
    to: '/change-pin',
    icon: <KeyRound size={22} />,
    label: 'Change PIN',
    colorClass: 'text-gray-600 bg-gray-50 hover:bg-gray-100',
  },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile } = useAuthContext();
  const { account, loading: accountLoading } = useAccount();
  const { transactions, loading: txLoading } = useTransactions(6);

  // Calculate remaining daily limit
  const today = new Date().toISOString().split('T')[0];
  const dailyLimitRemaining =
    account?.dailyWithdrawalDate === today
      ? account.dailyWithdrawalLimit - account.dailyWithdrawalUsed
      : account?.dailyWithdrawalLimit ?? 20000;

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto">
      {/* Greeting */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Good{' '}
          {new Date().getHours() < 12
            ? 'Morning'
            : new Date().getHours() < 17
            ? 'Afternoon'
            : 'Evening'}
          ,{' '}
          {userProfile?.name.split(' ')[0] || 'User'}! 👋
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          Here's your account overview.
        </p>
      </div>

      {/* Balance Card */}
      {accountLoading ? (
        <div className="skeleton h-52 rounded-2xl mb-6" />
      ) : account ? (
        <div className="mb-6">
          <BalanceCard
            account={account}
            userName={userProfile?.name || 'User'}
            dailyLimitRemaining={dailyLimitRemaining}
          />
        </div>
      ) : (
        <div className="card mb-6 text-center py-8 text-gray-400 text-sm">
          Account information unavailable.
        </div>
      )}

      {/* Quick Actions */}
      <div className="card mb-6">
        <h2 className="section-title">Quick Actions</h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {quickActions.map(({ to, icon, label, colorClass }) => (
            <QuickActionButton
              key={to}
              icon={icon}
              label={label}
              onClick={() => navigate(to)}
              colorClass={colorClass}
              disabled={account?.status === 'disabled'}
            />
          ))}
        </div>
        {account?.status === 'disabled' && (
          <p className="text-amber-600 text-xs mt-3 flex items-center gap-1.5">
            ⚠️ Your account is disabled. Contact admin to re-enable it.
          </p>
        )}
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title mb-0">Recent Transactions</h2>
          <button
            onClick={() => navigate('/statement')}
            className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
          >
            View All
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {txLoading ? (
          <SectionLoader message="Loading transactions..." />
        ) : transactions.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="w-8 h-8" />}
            title="No transactions yet"
            message="Start by making a deposit or transfer to see your transaction history."
            action={
              <button
                onClick={() => navigate('/deposit')}
                className="btn-primary text-sm px-4 py-2"
              >
                Make First Deposit
              </button>
            }
          />
        ) : (
          <div className="space-y-2">
            {transactions.map((tx) => (
              <TransactionRow
                key={tx.id}
                transaction={tx}
                onClick={() => navigate(`/transaction/${tx.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
