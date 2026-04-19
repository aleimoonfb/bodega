import { useCallback, useEffect, useRef, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { syncDatabase } from '@/db/sync';

export function useSync() {
  const [syncing, setSyncing] = useState(false);
  const [lastSynced, setLastSynced] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isSyncing = useRef(false);

  const sync = useCallback(async () => {
    if (isSyncing.current) return;
    isSyncing.current = true;
    setSyncing(true);
    setError(null);
    try {
      await syncDatabase();
      setLastSynced(new Date());
    } catch (e: any) {
      setError(e?.message ?? 'Error de sincronización');
    } finally {
      setSyncing(false);
      isSyncing.current = false;
    }
  }, []);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable) {
        sync();
      }
    });
    return unsub;
  }, [sync]);

  return { sync, syncing, lastSynced, error };
}
