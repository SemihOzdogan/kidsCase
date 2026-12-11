import { create, type StateCreator } from 'zustand';
import {
  devtools,
  persist,
  type PersistOptions,
  type PersistStorage,
} from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { appAsyncStorage } from './asyncStorage';

type ImmerCreator<T> = StateCreator<T, [['zustand/immer', never]], []>;

const isDev =
  typeof __DEV__ !== 'undefined'
    ? __DEV__
    : process.env.NODE_ENV !== 'production';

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
  /**
   * Persist backend. Defaults to app-global storage.
   * Pass sessionAsyncStorage for login-scoped tenant data.
   */
  storage?: PersistStorage<U> | PersistStorage<unknown>;
};

export function createPersistedAppStore<T, U = T>(
  name: string,
  initializer: ImmerCreator<T>,
  persistOptions: PersistedOptions<T, U>,
) {
  const { storage, name: persistName, ...rest } = persistOptions;
  return create<T>()(
    devtools(
      persist(immer(initializer), {
        skipHydration: true,
        ...rest,
        name: persistName,
        storage: (storage ?? appAsyncStorage) as PersistStorage<U>,
      }),
      {
        name,
        enabled: isDev,
      },
    ),
  );
}
