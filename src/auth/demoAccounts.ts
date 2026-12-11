import type { AuthSessionPayload } from '@/auth/types';

export interface DemoAccount {
  id: string;
  email: string;
  /** Short label on the sign-in screen. */
  label: string;
  /** Hint under the label (tenant name). */
  tenantHint: string;
  session: AuthSessionPayload;
}

/**
 * Two fixed demo logins — switch accounts to verify tenant isolation.
 */
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'alpha',
    email: 'ahmet@kidscase.demo',
    label: 'Ahmet Yılmaz',
    tenantHint: 'Tenant Alpha',
    session: {
      user: {
        id: 'user_alpha_parent',
        displayName: 'Ahmet Yılmaz',
        email: 'ahmet@kidscase.demo',
      },
      tenant: {
        id: 'tenant_alpha',
        displayName: 'Tenant Alpha',
        slug: 'alpha',
      },
      accessToken: 'mock.user_alpha_parent.tenant_alpha',
    },
  },
  {
    id: 'beta',
    email: 'zeynep@kidscase.demo',
    label: 'Zeynep Kara',
    tenantHint: 'Tenant Beta',
    session: {
      user: {
        id: 'user_beta_parent',
        displayName: 'Zeynep Kara',
        email: 'zeynep@kidscase.demo',
      },
      tenant: {
        id: 'tenant_beta',
        displayName: 'Tenant Beta',
        slug: 'beta',
      },
      accessToken: 'mock.user_beta_parent.tenant_beta',
    },
  },
];

export const DEFAULT_DEMO_ACCOUNT = DEMO_ACCOUNTS[0]!;

export function findDemoAccountByEmail(email: string): DemoAccount | undefined {
  const normalized = email.trim().toLowerCase();
  return DEMO_ACCOUNTS.find(a => a.email.toLowerCase() === normalized);
}
