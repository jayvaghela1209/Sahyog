import { useQuery } from '@tanstack/react-query';
import { eventsApi } from '@/services/api/events';
import { useApiMutation, useUndoableRemove } from './utils';

export const useEventsList = (params = {}) =>
  useQuery({ queryKey: ['events', 'list', params], queryFn: () => eventsApi.list(params) });

export const useEvent = (eventId) =>
  useQuery({ queryKey: ['events', 'detail', eventId], queryFn: () => eventsApi.get(eventId), enabled: Boolean(eventId) });

export const useCreateEvent = () =>
  useApiMutation((data) => eventsApi.create(data), {
    invalidate: ['events', 'ngos'],
    successMessage: (event) => `“${event.title}” created`,
  });

export const useUpdateEvent = () =>
  useApiMutation(({ id, ...patch }) => eventsApi.update(id, patch), {
    invalidate: ['events'],
    successMessage: 'Event updated',
  });

export const useSetEventStatus = () =>
  useApiMutation(({ id, status }) => eventsApi.setStatus(id, status), {
    invalidate: ['events'],
    successMessage: (event) => `Event ${event.status === 'open' ? 'published' : event.status}`,
  });

export const useRemoveEvent = () =>
  useUndoableRemove({
    rootKey: 'events',
    removeFn: (id) => eventsApi.remove(id),
    message: 'Event deleted',
    invalidate: ['applications', 'ngos'],
  });
