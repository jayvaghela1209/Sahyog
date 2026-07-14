import { db } from '../db';
import { fakeApi, ApiError } from '../fakeApi';
import { makeId } from '@/lib/id';

function conversationSummary(conversation, userId) {
  const otherId = conversation.participantIds.find((pid) => pid !== userId) ?? userId;
  const other = db.byId('users', otherId);
  const messages = db.where('messages', (m) => m.conversationId === conversation.id);
  const last = messages[messages.length - 1] ?? null;
  return {
    ...conversation,
    otherUser: other ? { id: other.id, name: other.name, role: other.role } : null,
    lastMessage: last ? { body: last.body, sentAt: last.sentAt, senderId: last.senderId } : null,
    unreadCount: messages.filter((m) => m.senderId !== userId && !m.readAt).length,
  };
}

export const messagesApi = {
  conversations: fakeApi((userId) =>
    db
      .where('conversations', (c) => c.participantIds.includes(userId))
      .map((c) => conversationSummary(c, userId))
      .sort((a, b) => ((a.lastMessageAt ?? '') < (b.lastMessageAt ?? '') ? 1 : -1)),
    { latency: [150, 400] }
  ),

  messages: fakeApi((conversationId) =>
    db
      .where('messages', (m) => m.conversationId === conversationId)
      .sort((a, b) => (a.sentAt > b.sentAt ? 1 : -1)),
    { latency: [150, 400] }
  ),

  send: fakeApi(({ conversationId, senderId, body }) => {
    const conversation = db.byId('conversations', conversationId);
    if (!conversation) throw new ApiError('Conversation not found', 404);
    const message = db.insert('messages', {
      id: makeId('msg'),
      conversationId,
      senderId,
      body,
      sentAt: new Date().toISOString(),
      readAt: null,
    });
    db.update('conversations', conversationId, { lastMessageAt: message.sentAt });
    return message;
  }, { latency: [150, 350] }),

  markConversationRead: fakeApi((conversationId, userId) => {
    const at = new Date().toISOString();
    db.where('messages', (m) => m.conversationId === conversationId && m.senderId !== userId && !m.readAt).forEach(
      (m) => db.update('messages', m.id, { readAt: at })
    );
    return { ok: true };
  }, { latency: [60, 150], safe: true }),

  start: fakeApi(({ fromUserId, toUserId, body }) => {
    let conversation = db
      .all('conversations')
      .find((c) => c.participantIds.includes(fromUserId) && c.participantIds.includes(toUserId));
    if (!conversation) {
      conversation = db.insert('conversations', {
        id: makeId('cnv'),
        participantIds: [fromUserId, toUserId],
        lastMessageAt: null,
      });
    }
    if (body) {
      const message = db.insert('messages', {
        id: makeId('msg'),
        conversationId: conversation.id,
        senderId: fromUserId,
        body,
        sentAt: new Date().toISOString(),
        readAt: null,
      });
      db.update('conversations', conversation.id, { lastMessageAt: message.sentAt });
    }
    return conversationSummary(db.byId('conversations', conversation.id), fromUserId);
  }),
};
