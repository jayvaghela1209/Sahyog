import { NavLink, useNavigate } from 'react-router';
import { LogOut } from 'lucide-react';
import { cn } from '@/lib/cn';
import { NAV_CONFIG, mobileNav } from '@/constants/nav';
import { ROLE_LABELS } from '@/constants/permissions';
import { PATHS, roleHome } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { useUiStore } from '@/stores/uiStore';
import { Avatar } from '@/components/ui/Avatar';
import { Drawer, DrawerBody, DrawerContent, DrawerHeader } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';

/** Slide-in drawer with the full nav — mobile counterpart of the sidebar. */
export function MobileNav() {
  const { user, role } = useAuth();
  const open = useUiStore((s) => s.mobileNavOpen);
  const setOpen = useUiStore((s) => s.setMobileNavOpen);
  const navigate = useNavigate();
  const groups = NAV_CONFIG[role] ?? [];

  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent side="left" className="max-w-[300px]">
        <DrawerHeader title="Sahayog" description={`${ROLE_LABELS[role]} workspace`} />
        <DrawerBody className="space-y-5 p-3">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-faint">
                {group.label}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.end}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-surface-2 hover:text-text'
                      )
                    }
                  >
                    <item.icon className="size-[18px]" aria-hidden />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </DrawerBody>
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3">
            <Avatar name={user?.name} seed={user?.id} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-text">{user?.name}</p>
              <p className="truncate text-xs text-faint">{user?.email}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Sign out"
              onClick={() => {
                setOpen(false);
                authService.logout();
                navigate(PATHS.home);
              }}
            >
              <LogOut className="size-4" aria-hidden />
            </Button>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

/** Fixed bottom tab bar — the 4 primary destinations for the current role. */
export function BottomNav() {
  const { role } = useAuth();
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);
  const items = mobileNav(role);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-5">
        {items.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors',
                isActive ? 'text-primary' : 'text-faint hover:text-muted'
              )
            }
          >
            <item.icon className="size-5" aria-hidden />
            {item.label.split(' ')[0]}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium text-faint transition-colors hover:text-muted"
        >
          <span className="flex size-5 flex-col items-center justify-center gap-[3px]" aria-hidden>
            <span className="h-0.5 w-4 rounded-full bg-current" />
            <span className="h-0.5 w-4 rounded-full bg-current" />
            <span className="h-0.5 w-4 rounded-full bg-current" />
          </span>
          More
        </button>
      </div>
    </nav>
  );
}
