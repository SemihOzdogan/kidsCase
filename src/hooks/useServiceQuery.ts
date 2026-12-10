import { useCallback, useEffect, useRef, useState } from 'react';
import { AppError, toAppError } from '@/services/errors';

export interface ServiceQueryState<T> {
  data: T | null;
  loading: boolean;
  error: AppError | null;
  reload: () => void;
}

export function useServiceQuery<T>(
  loader: () => Promise<T>,
  deps: unknown[] = [],
): ServiceQueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const dataRef = useRef<T | null>(null);
  dataRef.current = data;

  const reload = useCallback(() => {
    // Sync so focus-refresh doesn't paint stale content for a frame.
    setLoading(true);
    setError(null);
    setReloadKey(key => key + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const isInitialLoad = dataRef.current === null;
    // Keep previous UI (e.g. open ProfileModal) while language/deps refresh.
    if (isInitialLoad) {
      setLoading(true);
    }
    setError(null);

    loader()
      .then(result => {
        if (!cancelled) {
          setData(result);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(toAppError(err));
          setData(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- caller controls refresh via deps
  }, [...deps, reloadKey]);

  return { data, loading, error, reload };
}
