import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { MessageSquare, SendHorizonal } from 'lucide-react';
import { cn } from '@/lib/cn';
import { dayjs, formatTime, fromNow } from '@/lib/date';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/constants/permissions';
import { PATHS } from '@/constants/routes';
import {
  useConversations,
  useMarkConversationRead,
  useMessages,
  useSendMessage,
} from '@/hooks/queries/useMessages';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { IconButton } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { SearchInput } from '@/components/shared/SearchInput';
import { useIsMobile } from '@/hooks/useMediaQuery';

/** Two-pane messaging — shared by volunteer and NGO roles. */
export default function MessagesPage() {
  const { user, role } = useAuth();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const bottomRef = useRef(null);

  const { data: conversations, isLoading, isError, refetch } = useConversations(user?.id);
  const activeId = conversationId ?? (!isMobile ? conversations?.[0]?.id : null);
  const active = conversations?.find((c) => c.id === activeId);
  const { data: messages, isLoading: messagesLoading } = useMessages(activeId);
  const sendMessage = useSendMessage();
  const markRead = useMarkConversationRead();

  const basePath = PATHS[role]?.messages ?? PATHS.volunteer.messages;

  useEffect(() => {
    if (activeId && active?.unreadCount > 0) {
      markRead.mutate({ conversationId: activeId, userId: user.id });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, active?.unreadCount]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [messages?.length, activeId]);

  const filtered = (conversations ?? []).filter((c) =>
    c.otherUser?.name.toLowerCase().includes(search.toLowerCase())
  );

  function handleSend(event) {
    event.preventDefault();
    const body = draft.trim();
    if (!body || !activeId) return;
    setDraft('');
    sendMessage.mutate({ conversationId: activeId, senderId: user.id, body });
  }

  const showList = !isMobile || !activeId;
  const showThread = !isMobile || Boolean(activeId);

  if (isError) {
    return (
      <div>
        <h1 className="mb-6 text-xl font-extrabold sm:text-2xl">Messages</h1>
        <ErrorState onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100dvh-11.5rem)] min-h-[420px] flex-col md:h-[calc(100dvh-8.5rem)]">
      <h1 className="mb-4 text-xl font-extrabold sm:text-2xl">Messages</h1>
      <div className="grid min-h-0 flex-1 overflow-hidden rounded-card border border-border bg-surface shadow-xs md:grid-cols-[320px_1fr]">
        {/* Conversation list */}
        {showList && (
          <div className="flex min-h-0 flex-col border-border md:border-r">
            <div className="border-b border-border p-3">
              <SearchInput value={search} onChange={setSearch} placeholder="Search conversations…" />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="space-y-3 p-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-3">
                      <Skeleton className="size-10 rounded-full" />
                      <div className="flex-1 space-y-2 pt-1">
                        <Skeleton className="h-3.5 w-2/3" />
                        <Skeleton className="h-3 w-4/5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <EmptyState
                  compact
                  icon={MessageSquare}
                  title="No conversations"
                  description="Conversations with NGOs and volunteers will appear here."
                />
              ) : (
                filtered.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => navigate(`${basePath}/${conversation.id}`)}
                    className={cn(
                      'flex w-full items-start gap-3 border-b border-border px-4 py-3.5 text-left transition-colors hover:bg-surface-2/60',
                      conversation.id === activeId && 'bg-primary-soft/30'
                    )}
                  >
                    <Avatar name={conversation.otherUser?.name} seed={conversation.otherUser?.id} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[13px] font-semibold text-text">
                          {conversation.otherUser?.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-faint">{fromNow(conversation.lastMessageAt)}</span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        {conversation.lastMessage?.senderId === user.id ? 'You: ' : ''}
                        {conversation.lastMessage?.body}
                      </span>
                    </span>
                    {conversation.unreadCount > 0 && (
                      <span className="mt-1 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary stat-figure text-[10px] font-bold text-primary-fg">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        )}

        {/* Thread */}
        {showThread && (
          <div className="flex min-h-0 flex-col">
            {!active ? (
              <EmptyState
                icon={MessageSquare}
                title="Select a conversation"
                description="Pick a conversation from the list to read and reply."
                className="my-auto"
              />
            ) : (
              <>
                <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                  {isMobile && (
                    <button
                      type="button"
                      onClick={() => navigate(basePath)}
                      className="text-sm font-medium text-primary"
                    >
                      ← Back
                    </button>
                  )}
                  <Avatar name={active.otherUser?.name} seed={active.otherUser?.id} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-text">{active.otherUser?.name}</p>
                    <p className="text-xs text-faint">{ROLE_LABELS[active.otherUser?.role] ?? ''}</p>
                  </div>
                  <Badge tone="outline" className="ml-auto hidden sm:inline-flex">
                    {ROLE_LABELS[active.otherUser?.role]}
                  </Badge>
                </div>

                <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
                  {messagesLoading ? (
                    <div className="space-y-3">
                      <Skeleton className="h-10 w-2/3 rounded-2xl" />
                      <Skeleton className="ml-auto h-10 w-1/2 rounded-2xl" />
                      <Skeleton className="h-10 w-3/5 rounded-2xl" />
                    </div>
                  ) : (
                    (messages ?? []).map((message, index) => {
                      const mine = message.senderId === user.id;
                      const prev = messages[index - 1];
                      const showDay = !prev || !dayjs(prev.sentAt).isSame(message.sentAt, 'day');
                      return (
                        <div key={message.id}>
                          {showDay && (
                            <p className="my-4 text-center text-[11px] font-medium uppercase tracking-wide text-faint">
                              {dayjs(message.sentAt).format('D MMM YYYY')}
                            </p>
                          )}
                          <div className={cn('flex', mine ? 'justify-end' : 'justify-start')}>
                            <div
                              className={cn(
                                'max-w-[78%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed',
                                mine
                                  ? 'rounded-br-md bg-primary text-primary-fg'
                                  : 'rounded-bl-md bg-surface-2 text-text',
                                message._optimistic && 'opacity-60'
                              )}
                            >
                              {message.body}
                              <span className={cn('mt-0.5 block text-right text-[10px]', mine ? 'text-primary-fg/70' : 'text-faint')}>
                                {formatTime(message.sentAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-border p-3">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={`Message ${active.otherUser?.name ?? ''}…`}
                    aria-label="Message"
                    className="h-10 flex-1 rounded-full border border-border bg-surface-2/60 px-4 text-sm text-text outline-none transition-colors placeholder:text-faint focus:border-primary focus:bg-surface"
                  />
                  <IconButton label="Send message" variant="primary" type="submit" disabled={!draft.trim()}>
                    <SendHorizonal className="size-4.5" aria-hidden />
                  </IconButton>
                </form>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
