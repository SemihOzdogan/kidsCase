import { create, type StateCreator } from 'zustand';
import {
  devtools,
  persist,
  type PersistOptions,
} from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { appAsyncStorage } from './asyncStorage';

type ImmerCreator<T> = StateCreator<T, [['zustand/immer', never]], []>;

const isDev =
  typeof __DEV__ !== 'undefined'
    ? __DEV__
    : process.env.NODE_ENV !== 'production';

/** Session store: immer + Redux DevTools (dev only). */
export function createAppStore<T>(name: string, initializer: ImmerCreator<T>) {
  return create<T>()(
    devtools(immer(initializer), {
      name,
      enabled: isDev,
    }),
  );
}

type PersistedOptions<T, U> = Omit<
  PersistOptions<T, U>,
  'name' | 'storage'
> & {
  /** AsyncStorage key — keep stable across releases. */
  name: string;
};

/** Persisted store: immer + persist (skipHydration) + DevTools. */
export function createPersistedAppStore<T, U = T>(
  name: string,
  initializer: ImmerCreator<T>,
  persistOptions: PersistedOptions<T, U>,
) {
  return create<T>()(
    devtools(
      persist(immer(initializer), {
        storage: appAsyncStorage,
        skipHydration: true,
        ...persistOptions,
        name: persistOptions.name,
      }),
      {
        name,
        enabled: isDev,
      },
    ),
  );
}
