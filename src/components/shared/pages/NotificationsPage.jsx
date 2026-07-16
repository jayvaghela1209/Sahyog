import { useState } from 'react';
import { Award, Bell, CheckCheck, CircleDot, HandCoins, Info, Megaphone, ShieldAlert, Trash2, UserPlus, FileText } from 'lucide-react';
import { cn } from '@/lib/cn';
import { fromNow } from '@/lib/date';
import { useAuth } from '@/hooks/useAuth';
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useRemoveNotification,
} from '@/hooks/queries/useNotifications';
import { Button, IconButton } from '@/components/ui/Button';
import { Tabs, TabsList } from '@/components/ui/Tabs';
import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/ui/Skeleton';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';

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

/** Full notification center — shared by every role. */
export default function NotificationsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState('all');
  const { data: notifications, isLoading, isError, refetch } = useNotifications(user?.id, tab);
  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const remove = useRemoveNotification();

  const unreadCount = (notifications ?? []).filter((n) => !n.readAt).length;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        description="Everything that needs your attention, in one place."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => markAllRead.mutate(user.id)}
            disabled={tab === 'read' || unreadCount === 0}
            loading={markAllRead.isPending}
          >
            <CheckCheck className="size-4" aria-hidden />
            Mark all read
          </Button>
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList
          variant="pill"
          items={[
            { value: 'all', label: 'All' },
            { value: 'unread', label: 'Unread', count: tab === 'all' ? unreadCount : undefined },
            { value: 'read', label: 'Read' },
          ]}
          className="mb-5"
        />
      </Tabs>

      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : isLoading ? (
        <Card>
          <div className="space-y-4 p-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="size-10 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3.5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : !notifications?.length ? (
        <Card>
          <EmptyState
            icon={Bell}
            title={tab === 'unread' ? "You're all caught up" : 'No notifications yet'}
            description="Activity on your applications, events and account will show up here."
          />
        </Card>
      ) : (
        <Card className="divide-y divide-border overflow-hidden">
          {notifications.map((notification) => {
            const Icon = TYPE_ICONS[notification.type] ?? Info;
            const isUnread = !notification.readAt;
            return (
              <div
                key={notification.id}
                className={cn('group flex gap-4 p-4 transition-colors sm:p-5', isUnread && 'bg-primary-soft/25')}
              >
                <span
                  className={cn(
                    'mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl',
                    isUnread ? 'bg-primary-soft text-primary' : 'bg-surface-2 text-muted'
                  )}
                >
                  <Icon className="size-4.5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cn('text-sm', isUnread ? 'font-semibold text-text' : 'font-medium text-text')}>
                    {notification.title}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-muted">{notification.body}</p>
                  <p className="mt-1.5 text-xs text-faint">{fromNow(notification.createdAt)}</p>
                </div>
                <div className="flex shrink-0 items-start gap-1 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                  {isUnread && (
                    <Button variant="ghost" size="xs" onClick={() => markRead.mutate(notification.id)}>
                      Mark read
                    </Button>
                  )}
                  <IconButton
                    label="Delete notification"
                    size="icon-sm"
                    onClick={() => remove.mutate(notification.id)}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </IconButton>
                </div>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}
