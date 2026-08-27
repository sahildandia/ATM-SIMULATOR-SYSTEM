import React, { useEffect, useState } from 'react';
import {
  Users, CheckCircle, XCircle, ArrowRightLeft,
  ArrowDownCircle, ArrowUpCircle, Cpu, RefreshCw,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { StatCard } from '../../components/admin/StatCard';
import { SectionLoader } from '../../components/ui/LoadingSpinner';
import { getAdminStatsFn } from '../../services/functions';
import { getAllTransactions } from '../../firebase/firestore';
import { Transaction, AdminStats } from '../../types';
import { formatCurrency } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import { TransactionTypeBadge } from '../../components/ui/StatusBadge';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentTx, setRecentTx] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [statsData, txData] = await Promise.all([
        getAdminStatsFn(),
        getAllTransactions(10),
      ]);
      setStats(statsData);
      setRecentTx(txData);
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const chartData = stats
    ? [
        { name: 'Deposits', value: stats.totalDeposits, color: '#10b981' },
        { name: 'Withdrawals', value: stats.totalWithdrawals, color: '#ef4444' },
        { name: 'Transfers', value: stats.totalTransfers, color: '#6366f1' },
      ]
    : [];



  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">System overview & analytics</p>
        </div>
        <button onClick={loadData} disabled={loading} className="btn-secondary px-3 py-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <SectionLoader message="Loading statistics..." />
      ) : error ? (
        <div className="card text-center py-8 text-red-600">
          <p>{error}</p>
          <button onClick={loadData} className="btn-primary mt-4">Retry</button>
        </div>
      ) : stats ? (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              icon={Users}
              iconColor="text-indigo-600"
              iconBg="bg-indigo-50"
            />
            <StatCard
              title="Active Accounts"
              value={stats.activeAccounts}
              icon={CheckCircle}
              iconColor="text-green-600"
              iconBg="bg-green-50"
            />
            <StatCard
              title="Disabled Accounts"
              value={stats.disabledAccounts}
              icon={XCircle}
              iconColor="text-red-600"
              iconBg="bg-red-50"
            />
            <StatCard
              title="Total Transactions"
              value={stats.totalTransactions}
              icon={ArrowRightLeft}
              iconColor="text-purple-600"
              iconBg="bg-purple-50"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
            <StatCard
              title="Total Deposits"
              value={formatCurrency(stats.totalDeposits)}
              icon={ArrowDownCircle}
              iconColor="text-green-600"
              iconBg="bg-green-50"
            />
            <StatCard
              title="Total Withdrawals"
              value={formatCurrency(stats.totalWithdrawals)}
              icon={ArrowUpCircle}
              iconColor="text-red-600"
              iconBg="bg-red-50"
            />
            <StatCard
              title="Total Transfers"
              value={formatCurrency(stats.totalTransfers)}
              icon={ArrowRightLeft}
              iconColor="text-blue-600"
              iconBg="bg-blue-50"
            />
          </div>

          {/* ATM Cash + Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            {/* ATM Cash */}
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="w-5 h-5 text-orange-500" />
                <h3 className="font-bold text-gray-900">ATM Cash Inventory</h3>
              </div>
              <div className="text-center mb-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Total Cash Available</p>
                <p className="text-3xl font-extrabold text-gray-900">
                  {formatCurrency(stats.atmCash.totalCash)}
                </p>
              </div>
              <div className="space-y-3">
                {[
                  { denom: '₹500', count: stats.atmCash.notes500, value: stats.atmCash.notes500 * 500, color: 'bg-green-500' },
                  { denom: '₹200', count: stats.atmCash.notes200, value: stats.atmCash.notes200 * 200, color: 'bg-blue-500' },
                  { denom: '₹100', count: stats.atmCash.notes100, value: stats.atmCash.notes100 * 100, color: 'bg-purple-500' },
                ].map(({ denom, count, value, color }) => (
                  <div key={denom}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700">{denom} × {count} notes</span>
                      <span className="font-semibold text-gray-900">{formatCurrency(value)}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5">
                      <div
                        className={`${color} h-1.5 rounded-full`}
                        style={{ width: `${Math.min(100, (value / (stats.atmCash.totalCash || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              {/* Cash level indicator */}
              <div className={`mt-4 text-center text-xs font-semibold px-2 py-1 rounded-full ${
                stats.atmCash.totalCash < 10000
                  ? 'bg-red-100 text-red-700'
                  : stats.atmCash.totalCash < 50000
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-green-100 text-green-700'
              }`}>
                {stats.atmCash.totalCash < 10000
                  ? '⚠️ Low Cash — Refill Required'
                  : stats.atmCash.totalCash < 50000
                  ? '⚡ Cash Level: Medium'
                  : '✅ Cash Level: Adequate'}
              </div>
            </div>

            {/* Transaction Chart */}
            <div className="card">
              <h3 className="font-bold text-gray-900 mb-4">Transaction Volume</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData} margin={{ top: 5, right: 0, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                  <Tooltip
                    formatter={(value: number) => [formatCurrency(value), 'Amount']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="card">
            <h3 className="section-title">Recent Activity</h3>
            {recentTx.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-8">No transactions yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Account</th>
                      <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Type</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                      <th className="text-right py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTx.map((tx) => (
                      <tr key={tx.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-2.5 px-3 font-mono text-xs">{tx.accountNumber}</td>
                        <td className="py-2.5 px-3">
                          <TransactionTypeBadge type={tx.type} />
                        </td>
                        <td className="py-2.5 px-3 text-right font-semibold">
                          {tx.type !== 'pin_change' ? formatCurrency(tx.amount) : '—'}
                        </td>
                        <td className="py-2.5 px-3 text-right text-gray-500 text-xs">
                          {formatDate(tx.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
};
