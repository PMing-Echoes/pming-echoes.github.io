import { createContext, useState, useEffect, type ReactNode } from 'react';
import type { BackupStatus } from '../types';

interface BackupContextValue extends BackupStatus {
  setLastSync: (date: Date) => void;
  setCachedCounts: (articles: number, comments: number) => void;
}

export const BackupContext = createContext<BackupContextValue | null>(null);

export function BackupProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<BackupStatus>({
    lastSync: null,
    cachedArticles: 0,
    cachedComments: 0,
    isOnline: navigator.onLine,
  });

  useEffect(() => {
    const handleOnline = () => setStatus(s => ({ ...s, isOnline: true }));
    const handleOffline = () => setStatus(s => ({ ...s, isOnline: false }));

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const setLastSync = (date: Date) => {
    setStatus(s => ({ ...s, lastSync: date }));
  };

  const setCachedCounts = (articles: number, comments: number) => {
    setStatus(s => ({ ...s, cachedArticles: articles, cachedComments: comments }));
  };

  return (
    <BackupContext.Provider value={{ ...status, setLastSync, setCachedCounts }}>
      {children}
    </BackupContext.Provider>
  );
}
