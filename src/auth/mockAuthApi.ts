import {
  DEFAULT_DEMO_ACCOUNT,
  findDemoAccountByEmail,
} from '@/auth/demoAccounts';
import type { AuthSessionPayload } from '@/auth/types';

function delay(ms: number): Promise<void> {
  return new Promise(resolve => {
    setTimeout(resolve, ms);
  });
}

/**
 * Mock /auth/login — resolves a demo account by email.
 * Each account is bound to a different tenant + dataset.
 */
export async function mockSignIn(
  email = DEFAULT_DEMO_ACCOUNT.email,
): Promise<AuthSessionPayload> {
  await delay(350);
  const account = findDemoAccountByEmail(email) ?? DEFAULT_DEMO_ACCOUNT;
  return {
    user: { ...account.session.user },
    tenant: { ...account.session.tenant },
    accessToken: account.session.accessToken,
  };
}
