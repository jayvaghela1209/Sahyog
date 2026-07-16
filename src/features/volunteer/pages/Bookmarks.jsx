import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Building2, CalendarDays } from 'lucide-react';
import { PATHS } from '@/constants/routes';
import { useAuth } from '@/hooks/useAuth';
import { useBookmarks } from '@/hooks/queries/useVolunteers';
import { Tabs, TabsList } from '@/components/ui/Tabs';
import { PageHeader } from '@/components/shared/PageHeader';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { EventCard, EventCardSkeleton } from '../components/EventCard';
import { NgoCard, NgoCardSkeleton } from '../components/NgoCard';

export default function Bookmarks() {
  const { profileId } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useBookmarks(profileId);
  const [tab, setTab] = useState('events');

  const events = data?.events ?? [];
  const ngos = data?.ngos ?? [];

  const tabItems = [
    { value: 'events', label: 'Events', icon: CalendarDays, count: events.length },
    { value: 'ngos', label: 'NGOs', icon: Building2, count: ngos.length },
  ];

  return (
    <div>
      <PageHeader
        title="Bookmarks"
        description="Events and organisations you've saved to come back to later."
      />

      {isError ? (
        <ErrorState onRetry={refetch} className="rounded-card border border-border bg-surface" />
      ) : (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList items={tabItems} variant="pill" className="mb-5" aria-label="Bookmark type" />

          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) =>
                tab === 'events' ? <EventCardSkeleton key={i} /> : <NgoCardSkeleton key={i} />
              )}
            </div>
          ) : tab === 'events' ? (
            events.length === 0 ? (
              <div className="rounded-card border border-border bg-surface">
                <EmptyState
                  icon={CalendarDays}
                  title="No bookmarked events"
                  description="Tap the bookmark on any event card to keep it handy here."
                  actionLabel="Browse events"
                  onAction={() => navigate(PATHS.volunteer.events)}
                />
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {events.map((event, index) => (
                  <EventCard key={event.id} event={event} index={index} />
                ))}
              </div>
            )
          ) : ngos.length === 0 ? (
            <div className="rounded-card border border-border bg-surface">
              <EmptyState
                icon={Building2}
                title="No bookmarked NGOs"
                description="Bookmark organisations you admire to follow their work."
                actionLabel="Browse NGOs"
                onAction={() => navigate(PATHS.volunteer.ngos)}
              />
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {ngos.map((ngo, index) => (
                <NgoCard key={ngo.id} ngo={ngo} index={index} />
              ))}
            </div>
          )}
        </Tabs>
      )}
    </div>
  );
}
