import { useCallback, useEffect, useState } from 'react';
import { AppError, toAppError } from '../services/errors';

export type ServiceQueryState<T> = {
  data: T | null;
  loading: boolean;
  error: AppError | null;
  reload: () => void;
};

/**
 * Loads async service data once (or when `deps` / reload change).
 * Errors are normalized to AppError for consistent UI handling.
 */
export function useServiceQuery<T>(
  loader: () => Promise<T>,
  deps: unknown[] = [],
): ServiceQueryState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<AppError | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => {
    setReloadKey(key => key + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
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
