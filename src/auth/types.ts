/**
 * Login-scoped multi-tenancy.
 *
 * The authenticated user owns exactly one tenant for the session.
 * Data scope comes from login — the client never picks an organization.
 */
export type AuthStatus = 'unknown' | 'signedOut' | 'signedIn';

export interface AuthUser {
  id: string;
  displayName: string;
  email: string;
}

/** Tenant context embedded in the auth session (from /auth/login). */
export interface TenantContext {
  id: string;
  displayName: string;
  slug: string;
}

export interface AuthSession {
  user: AuthUser;
  tenant: TenantContext;
  /** Opaque access token — real backend JWT would carry tenant claims. */
  accessToken: string;
}

export interface AuthSessionPayload {
  user: AuthUser;
  tenant: TenantContext;
  accessToken: string;
}
