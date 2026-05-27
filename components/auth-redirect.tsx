import { Redirect, useRootNavigationState, useSegments } from 'expo-router';

import { useApp } from '@/contexts/app-context';
import { useAuth } from '@/contexts/auth-context';

/**
 * Declarative auth/onboarding routing. Avoids router.replace() racing before the
 * root Stack has mounted (which triggers "REPLACE was not handled" warnings).
 */
export function AuthRedirect() {
  const rootNavState = useRootNavigationState();
  const segments = useSegments();
  const { user, loading: authLoading } = useAuth();
  const { hasOnboarded, loading: appLoading } = useApp();

  if (!rootNavState?.key) return null;
  if (authLoading) return null;
  if (user && appLoading) return null;

  const root = segments[0];
  const inAuth = root === 'auth';
  const inOnboarding = root === 'onboarding';

  if (!user) {
    if (!inAuth) return <Redirect href="/auth" />;
    return null;
  }

  if (!hasOnboarded) {
    if (!inOnboarding) return <Redirect href="/onboarding" />;
    return null;
  }

  if (inAuth || inOnboarding) {
    return <Redirect href="/(tabs)" />;
  }

  return null;
}
