import type { AuthSession } from '@/auth/types';

export type SessionRequestHeaders = Record<string, string>;

/**
 * Headers derived from the login session.
 * Tenant is not chosen by the client — it comes with the token/session.
 */
export function buildSessionHeaders(
  session: AuthSession | null,
): SessionRequestHeaders {
  if (!session) {
    return {};
  }
  return {
    Authorization: `Bearer ${session.accessToken}`,
    'X-Tenant-Id': session.tenant.id,
    'X-User-Id': session.user.id,
  };
}
