import { useContext } from 'react';
import { BackupContext } from '../contexts/BackupContext';

export function useBackup() {
  const ctx = useContext(BackupContext);
  if (!ctx) {
    throw new Error('useBackup 必须在 BackupProvider 内部使用');
  }
  return ctx;
}
