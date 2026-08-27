import * as admin from "firebase-admin";

// ──────────────────────────────────────────────
// Firestore-compatible type aliases
// ──────────────────────────────────────────────
export type Timestamp = admin.firestore.Timestamp;
export type FieldValue = admin.firestore.FieldValue;

// ──────────────────────────────────────────────
// User profile stored in users/{uid}
// ──────────────────────────────────────────────
export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  phone: string;
  accountNumber: string; // 10-digit string
  role: "user" | "admin";
  status: "active" | "disabled";
  createdAt: Timestamp;
}

// ──────────────────────────────────────────────
// Account (financial data) stored in accounts/{uid}
// ──────────────────────────────────────────────
export interface Account {
  userId: string;
  accountNumber: string;
  balance: number; // in rupees (float)
  status: "active" | "disabled";
  dailyWithdrawalUsed: number;
  dailyWithdrawalLimit: number; // default 20000
  dailyWithdrawalDate: string; // 'YYYY-MM-DD' \u2014 reset when date changes
  createdAt: Timestamp;
}

// ──────────────────────────────────────────────
// Transaction record stored in transactions/{auto-id}
// ──────────────────────────────────────────────
export interface Transaction {
  userId: string;
  accountNumber: string;
  type:
    | "deposit"
    | "withdrawal"
    | "transfer_sent"
    | "transfer_received"
    | "pin_change";
  amount: number;
  balanceAfter: number;
  recipientAccount?: string;
  senderAccount?: string;
  description: string;
  status: "success" | "failed";
  createdAt: Timestamp;
}

// ──────────────────────────────────────────────
// ATM Config stored in atm/config
// ──────────────────────────────────────────────
export interface ATMConfig {
  dailyWithdrawalLimit: number; // 20000
  currency: string; // 'INR'
  maxDepositAmount: number; // 100000
  minWithdrawalAmount: number; // 100
  minDepositAmount: number; // 100
  maxTransferAmount: number; // 50000
}

// ──────────────────────────────────────────────
// ATM Cash Inventory stored in atm/cashInventory
// ──────────────────────────────────────────────
export interface ATMCashInventory {
  notes500: number;
  notes200: number;
  notes100: number;
  totalCash: number;
  lastUpdated: Timestamp;
}

// ──────────────────────────────────────────────
// PIN hash stored in pinHashes/{uid}
// ──────────────────────────────────────────────
export interface PinHash {
  pinHash: string; // bcrypt hash — never expose to client
}

// ──────────────────────────────────────────────
// Denomination breakdown result
// ──────────────────────────────────────────────
export interface Denominations {
  notes500: number;
  notes200: number;
  notes100: number;
}

// ──────────────────────────────────────────────
// Admin stats response
// ──────────────────────────────────────────────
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
