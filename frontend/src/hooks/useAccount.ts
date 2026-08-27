import { useState, useEffect } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { subscribeToAccount } from '../firebase/firestore';
import { Account } from '../types';

/**
 * Provides real-time account data using a Firestore onSnapshot listener.
 * The balance updates automatically when the server modifies it.
 */
export function useAccount() {
  const { currentUser } = useAuthContext();
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setAccount(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeToAccount(currentUser.uid, (acc) => {
      setAccount(acc);
      setLoading(false);
      setError(null);
    });

    return () => {
      unsubscribe();
    };
  }, [currentUser]);

  return { account, loading, error };
}
