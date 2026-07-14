import { useAuthStore } from '@/stores/authStore';
import { roleCan } from '@/constants/permissions';

/** const can = usePermission(); can('events.manage') */
export function usePermission() {
  const role = useAuthStore((s) => s.session?.role ?? null);
  return (permission) => (role ? roleCan(role, permission) : false);
}
