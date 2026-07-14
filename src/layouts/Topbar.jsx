import { useNavigate } from 'react-router';
import { LogOut, Menu, Search, Settings, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { useUiStore } from '@/stores/uiStore';
import { PATHS } from '@/constants/routes';
import { ROLE_LABELS } from '@/constants/permissions';
import { Avatar } from '@/components/ui/Avatar';
import { Kbd } from '@/components/ui/Kbd';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { NotificationCenter } from '@/components/shared/NotificationCenter';
import { ThemeToggle } from '@/components/shared/ThemeToggle';
import { Badge } from '@/components/ui/Badge';

export function Topbar() {
  const { user, role, demoMode } = useAuth();
  const navigate = useNavigate();
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);
  const setPaletteOpen = useUiStore((s) => s.setPaletteOpen);

  const settingsPath = PATHS[role]?.settings ?? PATHS.home;
  const profilePath = PATHS[role]?.profile ?? settingsPath;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-bg/80 px-4 backdrop-blur-md sm:px-6">
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open navigation menu"
        className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-text md:hidden"
      >
        <Menu className="size-5" aria-hidden />
      </button>

      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="hidden h-9.5 w-full max-w-md items-center gap-2.5 rounded-input border border-border bg-surface px-3.5 text-sm text-faint shadow-xs transition-colors hover:border-border-strong sm:flex"
      >
        <Search className="size-4" aria-hidden />
        <span className="flex-1 text-left">Search or jump to…</span>
        <span className="flex items-center gap-1">
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </button>
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        aria-label="Search"
        className="rounded-lg p-2 text-muted transition-colors hover:bg-surface-2 hover:text-text sm:hidden"
      >
        <Search className="size-5" aria-hidden />
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        {demoMode && (
          <Badge tone="accent" className="mr-1 hidden sm:inline-flex">
            Demo mode
          </Badge>
        )}
        <ThemeToggle />
        <NotificationCenter />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Account menu"
              className="ml-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Avatar name={user?.name} seed={user?.id} size="sm" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56">
            <DropdownMenuLabel className="normal-case tracking-normal">
              <span className="block text-[13px] font-semibold text-text">{user?.name}</span>
              <span className="block text-xs font-normal text-faint">
                {user?.email} · {ROLE_LABELS[role]}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem icon={User} onSelect={() => navigate(profilePath)}>
              Profile
            </DropdownMenuItem>
            <DropdownMenuItem icon={Settings} onSelect={() => navigate(settingsPath)}>
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              icon={LogOut}
              destructive
              onSelect={() => {
                authService.logout();
                navigate(PATHS.home);
              }}
            >
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
