import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Award, Bell, CheckCheck, CircleDot, HandCoins, Megaphone, ShieldAlert, UserPlus, FileText, Info } from 'lucide-react';
import { cn } from '@/lib/cn';
import { fromNow } from '@/lib/date';
import { useAuth } from '@/hooks/useAuth';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from '@/hooks/queries/useNotifications';
import { PATHS } from '@/constants/routes';
import { IconButton, Button } from '@/components/ui/Button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from './EmptyState';

const TYPE_ICONS = {
  application: CircleDot,
  applicant: UserPlus,
  certificate: Award,
  donation: HandCoins,
  campaign: Megaphone,
  verification: ShieldAlert,
  moderation: ShieldAlert,
  report: FileText,
  system: Info,
};

export function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const { data: unread = 0 } = useUnreadCount(user?.id);
  const { data: notifications, isLoading } = useNotifications(open ? user?.id : null);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();

  const items = (notifications ?? []).slice(0, 7);
  const allPath = PATHS[role]?.notifications ?? PATHS[role]?.root ?? PATHS.home;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <span className="relative inline-flex">
          <IconButton label={`Notifications${unread ? ` (${unread} unread)` : ''}`} variant="ghost">
            <Bell className="size-4.5" aria-hidden />
          </IconButton>
          {unread > 0 && (
            <span
              aria-hidden
              className="pointer-events-none absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-danger stat-figure text-[9px] font-bold text-white ring-2 ring-surface"
            >
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[380px] max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-heading text-sm font-bold text-text">Notifications</p>
          {unread > 0 && (
            <button
              type="button"
              onClick={() => markAllRead.mutate(user.id)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              <CheckCheck className="size-3.5" aria-hidden />
              Mark all read
            </button>
          )}
        </div>

        <div className="max-h-[380px] overflow-y-auto">
          {isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="size-9 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState compact icon={Bell} title="You're all caught up" description="New activity will appear here." />
          ) : (
            <ul className="divide-y divide-border">
              {items.map((notification) => {
                const Icon = TYPE_ICONS[notification.type] ?? Info;
                const isUnread = !notification.readAt;
                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (isUnread) markRead.mutate(notification.id);
                      }}
                      className={cn(
                        'flex w-full gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-2/60',
                        isUnread && 'bg-primary-soft/30'
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl',
                          isUnread ? 'bg-primary-soft text-primary' : 'bg-surface-2 text-muted'
                        )}
                      >
                        <Icon className="size-4" aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className={cn('block truncate text-[13px]', isUnread ? 'font-semibold text-text' : 'font-medium text-text')}>
                          {notification.title}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted">
                          {notification.body}
                        </span>
                        <span className="mt-1 block text-[11px] text-faint">{fromNow(notification.createdAt)}</span>
                      </span>
                      {isUnread && <span className="ml-auto mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-border p-2">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-center text-primary"
            onClick={() => {
              setOpen(false);
              navigate(allPath);
            }}
          >
            View all notifications
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
