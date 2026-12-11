import React from 'react';
import { useAuthStore } from '@/auth/store/store';
import { SignInScreen } from '@/auth/screens/SignInScreen';
import { LoadingState } from '@/shared/components/LoadingState';

export interface AuthGateProps {
  children: React.ReactNode;
}

/**
 * App shell: require a signed-in session.
 * Tenant scope is part of that session (login-scoped multi-tenancy).
 */
export function AuthGate({ children }: AuthGateProps) {
  const ready = useAuthStore(s => s.ready);
  const isSignedIn = useAuthStore(
    s => s.status === 'signedIn' && s.session != null,
  );

  if (!ready) {
    return <LoadingState />;
  }

  if (!isSignedIn) {
    return <SignInScreen />;
  }

  return <>{children}</>;
}
