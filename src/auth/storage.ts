const APP_STORAGE_PREFIX = '@kidsCase';

export function sessionStorageKey(tenantId: string, suffix: string): string {
  const id = tenantId.trim();
  if (!id) {
    throw new Error('sessionStorageKey requires a non-empty tenantId');
  }
  const normalized = suffix.replace(/^\/+/, '');
  return `${APP_STORAGE_PREFIX}/t/${id}/${normalized}`;
}

export function authSessionPersistKey(): string {
  return `${APP_STORAGE_PREFIX}/auth.session.v2`;
}
