import React, { useEffect, useState, useMemo } from 'react';
import { Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAllTransactions } from '../../firebase/firestore';
import { Transaction } from '../../types';
import { formatCurrency } from '../../utils/currency';
import { formatDate, formatTime, formatTxId } from '../../utils/date';
import { StatusBadge, TransactionTypeBadge } from '../../components/ui/StatusBadge';
import { SectionLoader } from '../../components/ui/LoadingSpinner';

const PAGE_SIZE = 15;

const TX_TYPES = [
  { value: '', label: 'All Types' },
  { value: 'deposit', label: 'Deposits' },
  { value: 'withdrawal', label: 'Withdrawals' },
  { value: 'transfer_sent', label: 'Transfers Sent' },
  { value: 'transfer_received', label: 'Transfers Received' },
  { value: 'pin_change', label: 'PIN Changes' },
];

export const AdminTransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const loadData = async () => {
    setLoading(true);
    try {
      const txs = await getAllTransactions(500);
      setTransactions(txs);
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const filtered = useMemo(() => {
    let result = [...transactions];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (tx) =>
          tx.accountNumber.includes(q) ||
          tx.description.toLowerCase().includes(q) ||
          tx.id.toLowerCase().includes(q) ||
          (tx.recipientAccount || '').includes(q) ||
          (tx.senderAccount || '').includes(q) ||
          String(tx.amount).includes(q)
      );
    }
    if (typeFilter) result = result.filter((tx) => tx.type === typeFilter);
    if (fromDate) {
      const from = new Date(fromDate);
      result = result.filter((tx) => tx.createdAt && tx.createdAt.toDate() >= from);
    }
    if (toDate) {
      const to = new Date(toDate);
      to.setHours(23, 59, 59, 999);
      result = result.filter((tx) => tx.createdAt && tx.createdAt.toDate() <= to);
    }
    return result;
  }, [transactions, search, typeFilter, fromDate, toDate]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">All Transactions</h1>
          <p className="page-subtitle">{filtered.length} transactions</p>
        </div>
        <button onClick={loadData} disabled={loading} className="btn-secondary px-3 py-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2 lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search by account, description, ID..."
              className="input-field pl-9"
            />
          </div>
          <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }} className="input-field">
            {TX_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <input type="date" value={fromDate} onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }} className="input-field" placeholder="From date" />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <SectionLoader message="Loading transactions..." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">ID</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Account</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Type</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Status</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Date & Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">No transactions found.</td>
                  </tr>
                ) : (
                  paginated.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs text-gray-500">{formatTxId(tx.id)}</td>
                      <td className="py-2.5 px-4 font-mono text-xs font-semibold">{tx.accountNumber}</td>
                      <td className="py-2.5 px-4">
                        <TransactionTypeBadge type={tx.type} />
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        {tx.type !== 'pin_change' ? (
                          <span className={`font-semibold ${tx.type === 'deposit' || tx.type === 'transfer_received' ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(tx.amount)}
                          </span>
                        ) : <span className="text-gray-400">—</span>}
                      </td>
                      <td className="py-2.5 px-4 hidden md:table-cell">
                        <StatusBadge status={tx.status} />
                      </td>
                      <td className="py-2.5 px-4 text-right text-xs text-gray-500 hidden sm:table-cell">
                        <div>{formatDate(tx.createdAt)}</div>
                        <div className="text-gray-400">{formatTime(tx.createdAt)}</div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">Page {currentPage} of {totalPages}</span>
              <div className="flex gap-2">
                <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-40">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-40">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
