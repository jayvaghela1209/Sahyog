import { useAuthStore } from '@/stores/authStore';

/** Read-only session facts for components. Actions live on authService. */
export function useAuth() {
  const session = useAuthStore((s) => s.session);
  return {
    session,
    user: session?.user ?? null,
    role: session?.role ?? null,
    profileId: session?.user?.profileId ?? null,
    isAuthenticated: Boolean(session),
    demoMode: Boolean(session?.demoMode),
  };
}
