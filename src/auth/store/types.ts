import type {
  AuthSession,
  AuthSessionPayload,
  AuthStatus,
  AuthUser,
} from '@/auth/types';

export interface AuthState {
  status: AuthStatus;
  session: AuthSession | null;
  ready: boolean;
}

export interface AuthActions {
  bootstrap: () => Promise<void>;
  signIn: (email?: string) => Promise<void>;
  signOut: () => Promise<void>;
  applySession: (payload: AuthSessionPayload) => Promise<void>;
  getSession: () => AuthSession | null;
}

export type AuthStore = AuthState & AuthActions;

export type AuthPersisted = {
  status: 'signedIn' | 'signedOut';
  session: AuthSession | null;
};

export type { AuthUser };
