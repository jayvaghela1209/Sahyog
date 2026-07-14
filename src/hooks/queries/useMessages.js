import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { messagesApi } from '@/services/api/messages';
import { useApiMutation } from './utils';

export const useConversations = (userId) =>
  useQuery({
    queryKey: ['messages', 'conversations', userId],
    queryFn: () => messagesApi.conversations(userId),
    enabled: Boolean(userId),
  });

export const useMessages = (conversationId) =>
  useQuery({
    queryKey: ['messages', 'thread', conversationId],
    queryFn: () => messagesApi.messages(conversationId),
    enabled: Boolean(conversationId),
  });

/** Optimistic send: the bubble appears instantly, rolls back on failure. */
export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => messagesApi.send(payload),
    onMutate: async (payload) => {
      const key = ['messages', 'thread', payload.conversationId];
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData(key);
      queryClient.setQueryData(key, (old = []) => [
        ...old,
        {
          id: `optimistic-${Date.now()}`,
          conversationId: payload.conversationId,
          senderId: payload.senderId,
          body: payload.body,
          sentAt: new Date().toISOString(),
          readAt: null,
          _optimistic: true,
        },
      ]);
      return { previous, key };
    },
    onError: (_error, _payload, context) => {
      if (context) queryClient.setQueryData(context.key, context.previous);
      toast.error('Message failed to send.');
    },
    onSettled: (_data, _error, payload) => {
      queryClient.invalidateQueries({ queryKey: ['messages', 'thread', payload.conversationId] });
      queryClient.invalidateQueries({ queryKey: ['messages', 'conversations'] });
    },
  });
}

export const useMarkConversationRead = () =>
  useApiMutation(({ conversationId, userId }) => messagesApi.markConversationRead(conversationId, userId), {
    invalidate: [['messages', 'conversations']],
  });

export const useStartConversation = () =>
  useApiMutation((payload) => messagesApi.start(payload), {
    invalidate: ['messages'],
    successMessage: 'Message sent',
  });
