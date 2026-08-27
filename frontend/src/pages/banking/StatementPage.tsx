import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useTransactions } from '../../hooks/useTransactions';
import { TransactionRow } from '../../components/banking/TransactionRow';
import { EmptyState } from '../../components/ui/EmptyState';
import { SectionLoader } from '../../components/ui/LoadingSpinner';
import { Transaction } from '../../types';

const PAGE_SIZE = 10;

const TX_TYPES: { value: string; label: string }[] = [
  { value: '', label: 'All Types' },
  { value: 'deposit', label: 'Deposits' },
  { value: 'withdrawal', label: 'Withdrawals' },
  { value: 'transfer_sent', label: 'Transfers Sent' },
  { value: 'transfer_received', label: 'Transfers Received' },
  { value: 'pin_change', label: 'PIN Changes' },
];

export const StatementPage: React.FC = () => {
  const navigate = useNavigate();
  const { transactions, loading } = useTransactions(200); // Load up to 200

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);

  const filtered = useMemo(() => {
    let result: Transaction[] = [...transactions];

    // Search
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (tx) =>
          tx.description.toLowerCase().includes(q) ||
          String(tx.amount).includes(q) ||
          (tx.recipientAccount || '').includes(q) ||
          (tx.senderAccount || '').includes(q) ||
          tx.id.toLowerCase().includes(q)
      );
    }

    // Type filter
    if (typeFilter) {
      result = result.filter((tx) => tx.type === typeFilter);
    }

    // Date range
    if (fromDate) {
      const from = new Date(fromDate);
      result = result.filter(
        (tx) => tx.createdAt && tx.createdAt.toDate() >= from
      );
    }
    if (toDate) {
      const to = new Date(toDate);
      to.setHours(23, 59, 59, 999);
      result = result.filter(
        (tx) => tx.createdAt && tx.createdAt.toDate() <= to
      );
    }

    // Sort
    result.sort((a, b) => {
      const aTime = a.createdAt?.toDate().getTime() ?? 0;
      const bTime = b.createdAt?.toDate().getTime() ?? 0;
      return sortOrder === 'desc' ? bTime - aTime : aTime - bTime;
    });

    return result;
  }, [transactions, search, typeFilter, fromDate, toDate, sortOrder]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('');
    setFromDate('');
    setToDate('');
    setSortOrder('desc');
    setCurrentPage(1);
  };

  const hasFilters = search || typeFilter || fromDate || toDate;

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="page-title">Transaction Statement</h1>
          <p className="page-subtitle">{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-semibold text-gray-700">Filters</span>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="ml-auto text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-medium"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Search */}
          <div className="relative sm:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search transactions..."
              className="input-field pl-9"
            />
          </div>

          {/* Type filter */}
          <select
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setCurrentPage(1); }}
            className="input-field"
          >
            {TX_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sortOrder}
            onChange={(e) => { setSortOrder(e.target.value as 'desc' | 'asc'); setCurrentPage(1); }}
            className="input-field"
          >
            <option value="desc">Newest First</option>
            <option value="asc">Oldest First</option>
          </select>

          {/* Date from */}
          <div>
            <label className="label text-xs">From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
              className="input-field"
            />
          </div>

          {/* Date to */}
          <div>
            <label className="label text-xs">To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
              className="input-field"
            />
          </div>
        </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-2">
        {loading ? (
          <SectionLoader message="Loading transactions..." />
        ) : paginated.length === 0 ? (
          <EmptyState
            title="No transactions found"
            message={
              hasFilters
                ? 'Try adjusting your filters to find transactions.'
                : 'Your transaction history will appear here.'
            }
            action={
              hasFilters ? (
                <button onClick={clearFilters} className="btn-secondary text-sm px-4 py-2">
                  Clear Filters
                </button>
              ) : undefined
            }
          />
        ) : (
          paginated.map((tx) => (
            <TransactionRow
              key={tx.id}
              transaction={tx}
              onClick={() => navigate(`/transaction/${tx.id}`)}
            />
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-100">
          <span className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="btn-secondary px-3 py-2 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="btn-secondary px-3 py-2 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
