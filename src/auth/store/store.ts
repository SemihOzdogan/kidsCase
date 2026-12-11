import AsyncStorage from '@react-native-async-storage/async-storage';
import { createPersistedAppStore } from '@/shared/store/_infra/createAppStore';
import { mockSignIn } from '@/auth/mockAuthApi';
import {
  rehydrateSessionScopedStores,
  resetSessionScopedState,
} from '@/auth/clearSessionData';
import {
  clearSessionRef,
  setSessionRef,
} from '@/auth/sessionRef';
import {
  pauseSessionStorageWrites,
  resumeSessionStorageWrites,
} from '@/auth/sessionAsyncStorage';
import { authSessionPersistKey } from '@/auth/storage';
import type { AuthSession, AuthSessionPayload, AuthUser } from '@/auth/types';
import type { AuthPersisted, AuthStore } from './types';

const STORAGE_KEY = authSessionPersistKey();
const SCHEMA_VERSION = 2;
const AUTO_SIGN_IN = true;

/** Ensure auth persist lands before a fast refresh can race it. */
async function flushAuthPersist(snapshot: AuthPersisted): Promise<void> {
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      state: snapshot,
      version: SCHEMA_VERSION,
    }),
  );
}

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const u = value as AuthUser;
  return (
    typeof u.id === 'string' &&
    typeof u.displayName === 'string' &&
    typeof u.email === 'string'
  );
}

function isAuthSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const s = value as AuthSession;
  return (
    isAuthUser(s.user) &&
    typeof s.accessToken === 'string' &&
    !!s.tenant &&
    typeof s.tenant.id === 'string' &&
    typeof s.tenant.displayName === 'string' &&
    typeof s.tenant.slug === 'string'
  );
}

function syncRefFromSession(session: AuthSession | null): void {
  if (!session) {
    clearSessionRef();
    return;
  }
  setSessionRef({
    tenantId: session.tenant.id,
    accessToken: session.accessToken,
  });
}

export const useAuthStore = createPersistedAppStore<AuthStore, AuthPersisted>(
  'auth',
  (set, get) => ({
    status: 'unknown',
    session: null,
    ready: false,

    getSession: () => get().session,

    applySession: async payload => {
      const next: AuthSession = {
        user: payload.user,
        tenant: payload.tenant,
        accessToken: payload.accessToken,
      };
      const prevTenantId = get().session?.tenant.id ?? null;
      const tenantChanged = prevTenantId !== next.tenant.id;

      syncRefFromSession(next);
      set(state => {
        state.status = 'signedIn';
        state.session = next;
        state.ready = true;
      });

      if (tenantChanged) {
        await rehydrateSessionScopedStores();
      }
    },

    signIn: async email => {
      const payload = await mockSignIn(email);
      await get().applySession(payload);
    },

    signOut: async () => {
      pauseSessionStorageWrites();
      try {
        await resetSessionScopedState();
      } finally {
        resumeSessionStorageWrites();
      }

      syncRefFromSession(null);
      set(state => {
        state.status = 'signedOut';
        state.session = null;
        state.ready = true;
      });
      await flushAuthPersist({ status: 'signedOut', session: null });
    },

    bootstrap: async () => {
      const { status, session } = get();

      // Explicit sign-out must survive refresh — never auto-login again.
      if (status === 'signedOut') {
        syncRefFromSession(null);
        set(state => {
          state.status = 'signedOut';
          state.session = null;
          state.ready = true;
        });
        return;
      }

      if (status === 'signedIn' && session) {
        // Re-validate mock session; keep the same user email.
        const payload = await mockSignIn(session.user.email);
        await get().applySession({
          ...payload,
          user: session.user,
        });
        return;
      }

      // First launch only (status still "unknown", no persisted session).
      if (AUTO_SIGN_IN) {
        await get().signIn();
        return;
      }

      syncRefFromSession(null);
      set(state => {
        state.status = 'signedOut';
        state.session = null;
        state.ready = true;
      });
    },
  }),
  {
    name: STORAGE_KEY,
    version: SCHEMA_VERSION,
    partialize: state => ({
      status: state.status === 'signedIn' ? 'signedIn' : 'signedOut',
      session: state.session,
    }),
    merge: (persisted, current) => {
      const incoming = persisted as Partial<AuthPersisted> | undefined;
      if (!incoming) {
        return current;
      }
      const status =
        incoming.status === 'signedIn' || incoming.status === 'signedOut'
          ? incoming.status
          : 'signedOut';
      const session = isAuthSession(incoming.session) ? incoming.session : null;
      if (status === 'signedIn' && session) {
        syncRefFromSession(session);
        return { ...current, status, session };
      }
      syncRefFromSession(null);
      return { ...current, status: 'signedOut', session: null };
    },
  },
);
