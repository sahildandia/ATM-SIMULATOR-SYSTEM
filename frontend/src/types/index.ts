import { Timestamp } from 'firebase/firestore';

// ─── User Profile (users/{uid}) ──────────────────────────────────────────────
export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  accountNumber: string; // 10-digit string
  role: 'user' | 'admin';
  status: 'active' | 'disabled';
  createdAt: Timestamp;
}

// ─── Account (accounts/{uid}) ────────────────────────────────────────────────
export interface Account {
  userId: string;
  accountNumber: string;
  balance: number; // in rupees
  status: 'active' | 'disabled';
  dailyWithdrawalUsed: number;
  dailyWithdrawalLimit: number;
  dailyWithdrawalDate: string; // 'YYYY-MM-DD'
  createdAt: Timestamp;
}

// ─── Transaction (transactions/{auto-id}) ────────────────────────────────────
export interface Transaction {
  id: string;
  userId: string;
  accountNumber: string;
  type:
    | 'deposit'
    | 'withdrawal'
    | 'transfer_sent'
    | 'transfer_received'
    | 'pin_change';
  amount: number;
  balanceAfter: number;
  recipientAccount?: string;
  senderAccount?: string;
  description: string;
  status: 'success' | 'failed';
  createdAt: Timestamp;
}

// ─── ATM Config (atm/config) ─────────────────────────────────────────────────
export interface ATMConfig {
  dailyWithdrawalLimit: number;
  currency: string;
  maxDepositAmount: number;
  minWithdrawalAmount: number;
  minDepositAmount: number;
  maxTransferAmount: number;
}

// ─── ATM Cash Inventory (atm/cashInventory) ──────────────────────────────────
export interface ATMCashInventory {
  notes500: number;
  notes200: number;
  notes100: number;
  totalCash: number;
  lastUpdated?: Timestamp;
}

// ─── Admin Stats ─────────────────────────────────────────────────────────────
export interface AdminStats {
  totalUsers: number;
  activeAccounts: number;
  disabledAccounts: number;
  totalTransactions: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTransfers: number;
  atmCash: {
    notes500: number;
    notes200: number;
    notes100: number;
    totalCash: number;
  };
}

// ─── Withdrawal result ───────────────────────────────────────────────────────
export interface WithdrawResult {
  success: true;
  newBalance: number;
  transactionId: string;
  denominations: {
    notes500: number;
    notes200: number;
    notes100: number;
  };
  remainingDailyLimit: number;
}
