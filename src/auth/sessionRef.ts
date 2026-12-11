/**
 * Sync mirror of the auth session scope for storage adapters + interceptors.
 * Updated whenever the auth store applies or clears a session.
 */
let tenantId: string | null = null;
let accessToken: string | null = null;

export function getSessionTenantIdSync(): string | null {
  return tenantId;
}

export function getSessionAccessTokenSync(): string | null {
  return accessToken;
}

export function setSessionRef(next: {
  tenantId: string | null;
  accessToken: string | null;
}): void {
  tenantId = next.tenantId;
  accessToken = next.accessToken;
}

export function clearSessionRef(): void {
  tenantId = null;
  accessToken = null;
}
