import React, { useEffect, useState } from 'react';
import { Search, RefreshCw, UserCheck, UserX, ChevronLeft, ChevronRight, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { getAllUsers, getAllAccounts, getTransactionsByAccount } from '../../firebase/firestore';
import { adminDisableAccountFn, adminEnableAccountFn } from '../../services/functions';
import { UserProfile, Account, Transaction } from '../../types';
import { formatCurrency } from '../../utils/currency';
import { formatDate } from '../../utils/date';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { SectionLoader } from '../../components/ui/LoadingSpinner';
import { TransactionTypeBadge } from '../../components/ui/StatusBadge';

const PAGE_SIZE = 10;

interface UserWithAccount extends UserProfile {
  account?: Account;
}

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<UserWithAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'' | 'active' | 'disabled'>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [actionUserId, setActionUserId] = useState('');
  const [actionType, setActionType] = useState<'enable' | 'disable' | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithAccount | null>(null);
  const [userTx, setUserTx] = useState<Transaction[]>([]);
  const [txLoading, setTxLoading] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, accountsData] = await Promise.all([
        getAllUsers(),
        getAllAccounts(),
      ]);
      const accountMap = new Map(accountsData.map((a) => [a.userId, a]));
      const combined: UserWithAccount[] = usersData.map((u) => ({
        ...u,
        account: accountMap.get(u.uid),
      }));
      setUsers(combined);
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.accountNumber.includes(q) ||
      u.phone.includes(q);
    const matchesStatus = !statusFilter || u.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleAction = async () => {
    if (!actionType || !actionUserId) return;
    setActionLoading(true);
    try {
      if (actionType === 'disable') {
        await adminDisableAccountFn({ userId: actionUserId });
        toast.success('Account disabled.');
      } else {
        await adminEnableAccountFn({ userId: actionUserId });
        toast.success('Account enabled.');
      }
      await loadData();
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message);
    } finally {
      setActionLoading(false);
      setActionType(null);
      setActionUserId('');
    }
  };

  const viewUser = async (user: UserWithAccount) => {
    setSelectedUser(user);
    setTxLoading(true);
    const txs = await getTransactionsByAccount(user.accountNumber, 5);
    setUserTx(txs);
    setTxLoading(false);
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">{users.length} registered users</p>
        </div>
        <button onClick={loadData} disabled={loading} className="btn-secondary px-3 py-2">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filters */}
      <div className="card mb-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            placeholder="Search by name, email, account..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value as '' | 'active' | 'disabled'); setCurrentPage(1); }}
          className="input-field sm:w-40"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="disabled">Disabled</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <SectionLoader message="Loading users..." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">User</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Account</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Balance</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-right py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-400">No users found.</td>
                  </tr>
                ) : (
                  paginated.map((user) => (
                    <tr key={user.uid} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          <p className="text-xs text-gray-400">{user.email}</p>
                          <p className="text-xs text-gray-400">{user.phone}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 hidden sm:table-cell">
                        <div>
                          <p className="font-mono text-xs font-semibold">{user.accountNumber}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {user.role === 'admin' ? '🛡️ Admin' : '👤 User'}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right hidden md:table-cell">
                        <span className="font-semibold">
                          {user.account ? formatCurrency(user.account.balance) : '—'}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={user.status} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => viewUser(user)}
                            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {user.role !== 'admin' && (
                            user.status === 'active' ? (
                              <button
                                onClick={() => { setActionUserId(user.uid); setActionType('disable'); }}
                                className="flex items-center gap-1 text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors font-medium"
                              >
                                <UserX className="w-3.5 h-3.5" />
                                Disable
                              </button>
                            ) : (
                              <button
                                onClick={() => { setActionUserId(user.uid); setActionType('enable'); }}
                                className="flex items-center gap-1 text-xs text-green-600 hover:bg-green-50 px-2 py-1 rounded-lg transition-colors font-medium"
                              >
                                <UserCheck className="w-3.5 h-3.5" />
                                Enable
                              </button>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
              <span className="text-sm text-gray-500">
                {filtered.length} users · Page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* User Detail Panel (Modal) */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedUser(null)} />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
              <button
                onClick={() => setSelectedUser(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
              >✕</button>
              <h3 className="text-lg font-bold mb-4">User Details</h3>
              <div className="space-y-2 text-sm mb-4">
                <DetailRow label="Name" value={selectedUser.name} />
                <DetailRow label="Email" value={selectedUser.email} />
                <DetailRow label="Phone" value={selectedUser.phone} />
                <DetailRow label="Account" value={selectedUser.accountNumber} />
                <DetailRow label="Balance" value={selectedUser.account ? formatCurrency(selectedUser.account.balance) : '—'} />
                <DetailRow label="Status" value={<StatusBadge status={selectedUser.status} />} />
                <DetailRow label="Joined" value={formatDate(selectedUser.createdAt)} />
              </div>
              <h4 className="font-semibold text-sm text-gray-700 mb-2">Last 5 Transactions</h4>
              {txLoading ? (
                <p className="text-xs text-gray-400">Loading...</p>
              ) : userTx.length === 0 ? (
                <p className="text-xs text-gray-400">No transactions.</p>
              ) : (
                <div className="space-y-1.5">
                  {userTx.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between text-xs bg-gray-50 rounded-lg px-3 py-2">
                      <TransactionTypeBadge type={tx.type} />
                      <span className={tx.type === 'deposit' || tx.type === 'transfer_received' ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                        {tx.type !== 'pin_change' ? formatCurrency(tx.amount) : '—'}
                      </span>
                      <span className="text-gray-400">{formatDate(tx.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm Action Dialog */}
      <ConfirmDialog
        isOpen={!!actionType}
        onClose={() => { setActionType(null); setActionUserId(''); }}
        onConfirm={handleAction}
        title={actionType === 'disable' ? 'Disable Account' : 'Enable Account'}
        variant={actionType === 'disable' ? 'danger' : 'success'}
        confirmText={actionType === 'disable' ? 'Disable Account' : 'Enable Account'}
        isLoading={actionLoading}
        message={
          actionType === 'disable'
            ? 'The user will no longer be able to perform any transactions. You can re-enable the account later.'
            : 'The user will regain full access to their account and can perform transactions.'
        }
      />
    </div>
  );
};

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between gap-4 border-b border-gray-50 pb-2">
    <span className="text-gray-500">{label}</span>
    <span className="font-medium text-right">{value}</span>
  </div>
);
