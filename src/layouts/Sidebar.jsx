import { NavLink, useNavigate } from 'react-router';
import { ChevronsLeft, ChevronsRight, LogOut } from 'lucide-react';
import { cn } from '@/lib/cn';
import { NAV_CONFIG } from '@/constants/nav';
import { ROLE_LABELS } from '@/constants/permissions';
import { PATHS, roleHome } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { authService } from '@/services/authService';
import { useUiStore } from '@/stores/uiStore';
import { Avatar } from '@/components/ui/Avatar';
import { Tooltip } from '@/components/ui/Tooltip';
import { Brand, BrandMark } from '@/components/shared/Brand';

function NavItem({ item, collapsed }) {
  const link = (
    <NavLink
      to={item.path}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
          collapsed && 'justify-center px-0 py-2.5',
          isActive
            ? 'bg-primary-soft text-primary'
            : 'text-muted hover:bg-surface-2 hover:text-text'
        )
      }
    >
      <item.icon className="size-[18px] shrink-0" aria-hidden />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );
  return collapsed ? (
    <Tooltip content={item.label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

export function Sidebar() {
  const { user, role } = useAuth();
  const collapsed = useUiStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const navigate = useNavigate();
  const groups = NAV_CONFIG[role] ?? [];

  return (
    <aside
      aria-label="Primary navigation"
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-border bg-surface md:flex',
        'transition-[width] duration-200 ease-out',
        collapsed ? 'w-[76px]' : 'w-[260px]'
      )}
    >
      <div className={cn('flex h-16 shrink-0 items-center border-b border-border', collapsed ? 'justify-center' : 'justify-between px-4')}>
        {collapsed ? <BrandMark /> : <Brand to={roleHome(role)} />}
        {!collapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Collapse sidebar"
            className="rounded-lg p-1.5 text-faint transition-colors hover:bg-surface-2 hover:text-text"
          >
            <ChevronsLeft className="size-4" aria-hidden />
          </button>
        )}
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto p-3 no-scrollbar">
        {collapsed && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Expand sidebar"
            className="mx-auto flex w-full items-center justify-center rounded-xl py-2 text-faint transition-colors hover:bg-surface-2 hover:text-text"
          >
            <ChevronsRight className="size-4" aria-hidden />
          </button>
        )}
        {groups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-faint">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavItem key={item.path} item={item} collapsed={collapsed} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className={cn('shrink-0 border-t border-border p-3', collapsed && 'px-2')}>
        <div className={cn('flex items-center gap-3 rounded-xl p-2', collapsed && 'justify-center p-1')}>
          <Avatar name={user?.name} seed={user?.id} size="sm" />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-text">{user?.name}</p>
              <p className="truncate text-xs text-faint">{ROLE_LABELS[role]}</p>
            </div>
          )}
          {!collapsed && (
            <Tooltip content="Sign out">
              <button
                type="button"
                aria-label="Sign out"
                onClick={() => {
                  authService.logout();
                  navigate(PATHS.home);
                }}
                className="rounded-lg p-2 text-faint transition-colors hover:bg-danger-soft hover:text-danger"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </Tooltip>
          )}
        </div>
      </div>
    </aside>
  );
}
