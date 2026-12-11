import type { AuthStore } from './types';

export const selectAuthStatus = (s: AuthStore) => s.status;
export const selectAuthSession = (s: AuthStore) => s.session;
export const selectAuthUser = (s: AuthStore) => s.session?.user ?? null;
export const selectAuthTenant = (s: AuthStore) => s.session?.tenant ?? null;
export const selectAuthReady = (s: AuthStore) => s.ready;
export const selectIsSignedIn = (s: AuthStore) =>
  s.status === 'signedIn' && s.session != null;
