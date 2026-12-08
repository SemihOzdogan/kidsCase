import { useEffect, useState } from 'react';
import { subscribeChildrenStore } from '../services/childrenStore';

/**
 * Bumps when the family store changes so service queries can refetch.
 */
export function useChildrenStoreVersion(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    return subscribeChildrenStore(() => {
      setVersion(current => current + 1);
    });
  }, []);

  return version;
}
