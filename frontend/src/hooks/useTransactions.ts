import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { subscribeToTransactions } from '../firebase/firestore';
import { Transaction } from '../types';

/**
 * Provides real-time transaction data using a Firestore onSnapshot listener.
 */
export function useTransactions(maxResults = 20) {
  const { currentUser } = useAuthContext();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setTransactions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToTransactions(
      currentUser.uid,
      (txs) => {
        setTransactions(txs);
        setLoading(false);
        setError(null);
      },
      maxResults
    );

    return () => {
      unsubscribe();
    };
  }, [currentUser, maxResults]);

  return { transactions, loading, error };
}
