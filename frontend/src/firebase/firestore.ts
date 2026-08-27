import {
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import { db } from './config';
import { UserProfile, Account, Transaction } from '../types';

// ─── User Profile ────────────────────────────────────────────────────────────

/**
 * Fetches the user profile from users/{uid}
 */
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docSnap = await getDoc(doc(db, 'users', uid));
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  } catch (err) {
    console.error('Error fetching user profile:', err);
    return null;
  }
}

/**
 * Updates user profile fields (only name and phone — enforced by Firestore rules)
 */
export async function updateUserProfile(
  uid: string,
  updates: Partial<Pick<UserProfile, 'name' | 'phone'>>
): Promise<void> {
  await updateDoc(doc(db, 'users', uid), updates);
}

// ─── Account ─────────────────────────────────────────────────────────────────

/**
 * Fetches account data from accounts/{uid}
 */
export async function getAccount(uid: string): Promise<Account | null> {
  try {
    const docSnap = await getDoc(doc(db, 'accounts', uid));
    if (docSnap.exists()) {
      return docSnap.data() as Account;
    }
    return null;
  } catch (err) {
    console.error('Error fetching account:', err);
    return null;
  }
}

/**
 * Subscribes to real-time account updates (for live balance display)
 * Returns an unsubscribe function.
 */
export function subscribeToAccount(
  uid: string,
  callback: (account: Account | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, 'accounts', uid),
    (snap) => {
      if (snap.exists()) {
        callback(snap.data() as Account);
      } else {
        callback(null);
      }
    },
    (err) => {
      console.error('Account subscription error:', err);
      callback(null);
    }
  );
}

// ─── Transactions ─────────────────────────────────────────────────────────────

/**
 * Fetches the user's transactions, ordered by date descending.
 */
export async function getTransactions(
  uid: string,
  maxResults = 50
): Promise<Transaction[]> {
  try {
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(maxResults)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
  } catch (err) {
    console.error('Error fetching transactions:', err);
    return [];
  }
}

/**
 * Fetches a single transaction by ID.
 */
export async function getTransaction(txId: string): Promise<Transaction | null> {
  try {
    const snap = await getDoc(doc(db, 'transactions', txId));
    if (snap.exists()) {
      return { id: snap.id, ...snap.data() } as Transaction;
    }
    return null;
  } catch (err) {
    console.error('Error fetching transaction:', err);
    return null;
  }
}

/**
 * Subscribes to real-time transaction updates for a user.
 */
export function subscribeToTransactions(
  uid: string,
  callback: (transactions: Transaction[]) => void,
  maxResults = 20
): Unsubscribe {
  const q = query(
    collection(db, 'transactions'),
    where('userId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(maxResults)
  );
  return onSnapshot(
    q,
    (snap) => {
      const txs = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
      callback(txs);
    },
    (err) => {
      console.error('Transactions subscription error:', err);
      callback([]);
    }
  );
}

// ─── Admin: All Users ─────────────────────────────────────────────────────────

/**
 * Admin only: fetches all user profiles.
 */
export async function getAllUsers(): Promise<UserProfile[]> {
  try {
    const snap = await getDocs(collection(db, 'users'));
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    console.error('Error fetching all users:', err);
    return [];
  }
}

/**
 * Admin only: fetches all accounts.
 */
export async function getAllAccounts(): Promise<Account[]> {
  try {
    const snap = await getDocs(collection(db, 'accounts'));
    return snap.docs.map((d) => d.data() as Account);
  } catch (err) {
    console.error('Error fetching all accounts:', err);
    return [];
  }
}

/**
 * Admin only: fetches all transactions.
 */
export async function getAllTransactions(maxResults = 200): Promise<Transaction[]> {
  try {
    const q = query(
      collection(db, 'transactions'),
      orderBy('createdAt', 'desc'),
      limit(maxResults)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
  } catch (err) {
    console.error('Error fetching all transactions:', err);
    return [];
  }
}

/**
 * Fetches transactions for a specific account (admin use).
 */
export async function getTransactionsByAccount(
  accountNumber: string,
  maxResults = 20
): Promise<Transaction[]> {
  try {
    const q = query(
      collection(db, 'transactions'),
      where('accountNumber', '==', accountNumber),
      orderBy('createdAt', 'desc'),
      limit(maxResults)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Transaction));
  } catch (err) {
    console.error('Error fetching transactions by account:', err);
    return [];
  }
}
