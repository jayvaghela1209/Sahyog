import { useAuth } from '@/hooks/useAuth';
import { useToggleBookmark, useVolunteer } from '@/hooks/queries/useVolunteers';

/**
 * Shared bookmark state for the signed-in volunteer — reads the filled state
 * from the volunteer profile and toggles via the bookmark mutation.
 */
export function useBookmark() {
  const { profileId } = useAuth();
  const { data: volunteer } = useVolunteer(profileId);
  const toggleBookmark = useToggleBookmark();

  const isBookmarked = (kind, targetId) => {
    const key = kind === 'event' ? 'eventIds' : 'ngoIds';
    return Boolean(volunteer?.bookmarks?.[key]?.includes(targetId));
  };

  const toggle = (kind, targetId) => {
    if (!profileId) return;
    toggleBookmark.mutate({ volunteerId: profileId, kind, targetId });
  };

  return { isBookmarked, toggle, isPending: toggleBookmark.isPending };
}
