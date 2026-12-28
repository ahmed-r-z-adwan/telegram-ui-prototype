/**
 * All changes to shared application data go through this reducer.
 * It is a pure function (state + action -> new state), so it is easy to
 * explain and is covered by tests in tests/logic.test.mjs.
 */
import type { AppData, Channel, ChannelPost, Conversation, Group, ID, Message, PrivateChat, Reaction, VoiceNote } from '../models/types';

export type AppAction =
  | { type: 'HYDRATE'; data: AppData }
  | { type: 'SIGN_IN'; phone: string }
  | { type: 'SIGN_OUT' }
  | { type: 'SEND_MESSAGE'; conversationId: ID; id: ID; text: string; date: number; replyToId?: ID; forwardedFrom?: string }
  | { type: 'SEND_PHOTO'; conversationId: ID; id: ID; mediaId: ID; image: string; date: number; caption?: string; replyToId?: ID; forwardedFrom?: string }
  | { type: 'SEND_VOICE'; conversationId: ID; id: ID; voice: VoiceNote; date: number; replyToId?: ID; forwardedFrom?: string }
  /** A simulated answer. `isOpen` tells whether the user is looking at that chat. */
  | { type: 'RECEIVE_MESSAGE'; conversationId: ID; id: ID; senderId: ID; text: string; date: number; isOpen: boolean; replyToId?: ID }
  | { type: 'EDIT_MESSAGE'; id: ID; text: string }
  | { type: 'DELETE_MESSAGE'; id: ID }
  | { type: 'REACT_TO_MESSAGE'; id: ID; emoji: string }
  | { type: 'PIN_MESSAGE'; conversationId: ID; messageId: ID | undefined }
  | { type: 'SET_DRAFT'; conversationId: ID; text: string }
  | { type: 'CLEAR_HISTORY'; conversationId: ID }
  | { type: 'DELETE_CONVERSATIONS'; ids: ID[] }
  | { type: 'SET_PINNED'; ids: ID[]; pinned: boolean }
  | { type: 'SET_MUTED'; ids: ID[]; muted: boolean }
  | { type: 'SET_READ'; ids: ID[]; read: boolean }
  | { type: 'SET_SIMULATE_REPLIES'; enabled: boolean }
  | { type: 'MARK_MESSAGE_READ'; id: ID }
  | { type: 'MARK_CONVERSATION_READ'; conversationId: ID }
  | { type: 'TOGGLE_MUTE'; conversationId: ID }
  | { type: 'ENSURE_PRIVATE_CHAT'; contactId: ID; date: number }
  | { type: 'CREATE_GROUP'; id: ID; title: string; memberIds: ID[]; date: number }
  | { type: 'CREATE_CHANNEL'; id: ID; title: string; description: string; username: string; date: number }
  | { type: 'TOGGLE_REACTION'; postId: ID; emoji: string }
  | { type: 'ADD_POST'; channelId: ID; id: ID; text: string; date: number; photo?: { mediaId: ID; image: string } };

/** Applies `change` to the listed conversations and leaves the others untouched. */
function updateConversations(state: AppData, ids: ID[], change: (c: Conversation) => Conversation): AppData {
  return { ...state, conversations: state.conversations.map((c) => (ids.includes(c.id) ? change(c) : c)) };
}

/**
 * Tapping a reaction selects it, tapping it again removes it, and choosing a
 * different one replaces the old one (one reaction per user, as in Telegram).
 */
export function toggleReaction(reactions: Reaction[], emoji: string): Reaction[] {
  const wasChosen = reactions.some((r) => r.emoji === emoji && r.chosen);
  const without = reactions
    .map((r) => (r.chosen ? { ...r, chosen: false, count: r.count - 1 } : r))
    .filter((r) => r.count > 0);
  if (wasChosen) return without;
  if (without.some((r) => r.emoji === emoji)) {
    return without.map((r) => (r.emoji === emoji ? { ...r, chosen: true, count: r.count + 1 } : r));
  }
  return [...without, { emoji, count: 1, chosen: true }];
}

export function appReducer(state: AppData, action: AppAction): AppData {
  switch (action.type) {
    case 'HYDRATE':
      return action.data;

    case 'SIGN_IN':
      return {
        ...state,
        session: { isSignedIn: true, phone: action.phone },
        me: { ...state.me, phone: action.phone },
      };

    case 'SIGN_OUT':
      return { ...state, session: { isSignedIn: false, phone: '' } };

    case 'SEND_MESSAGE': {
      const text = action.text.trim();
      if (!text) return state; // empty messages are ignored
      return {
        ...state,
        messages: [
          ...state.messages,
          {
            id: action.id,
            conversationId: action.conversationId,
            senderId: 'me',
            text,
            date: action.date,
            status: 'sent',
            replyToId: action.replyToId,
            forwardedFrom: action.forwardedFrom,
          },
        ],
        drafts: { ...state.drafts, [action.conversationId]: '' },
      };
    }

    case 'SEND_PHOTO': {
      // The photo is a message and also appears in the chat's Shared Media.
      const caption = action.caption?.trim() ?? '';
      const message: Message = {
        id: action.id,
        conversationId: action.conversationId,
        senderId: 'me',
        text: caption,
        mediaId: action.mediaId,
        date: action.date,
        status: 'sent',
        replyToId: action.replyToId,
        forwardedFrom: action.forwardedFrom,
      };
      return {
        ...state,
        messages: [...state.messages, message],
        media: [
          ...state.media,
          {
            id: action.mediaId,
            conversationId: action.conversationId,
            image: action.image,
            senderId: 'me',
            date: action.date,
            caption: caption || undefined,
          },
        ],
      };
    }

    case 'SEND_VOICE': {
      const message: Message = {
        id: action.id,
        conversationId: action.conversationId,
        senderId: 'me',
        text: '',
        voice: action.voice,
        date: action.date,
        status: 'sent',
        replyToId: action.replyToId,
        forwardedFrom: action.forwardedFrom,
      };
      return { ...state, messages: [...state.messages, message] };
    }

    case 'RECEIVE_MESSAGE': {
      // The chat may have been deleted while the contact was "typing".
      if (!state.conversations.some((c) => c.id === action.conversationId)) return state;
      const received: Message = {
        id: action.id,
        conversationId: action.conversationId,
        senderId: action.senderId,
        text: action.text,
        date: action.date,
        status: 'read',
        replyToId: action.replyToId,
      };
      const next: AppData = {
        ...state,
        messages: [...state.messages, received],
        // Someone who has just written is online.
        contacts: state.contacts.map((c) => (c.id === action.senderId ? { ...c, isOnline: true, status: 'online' } : c)),
      };
      if (action.isOpen) return next;
      return updateConversations(next, [action.conversationId], (c) => ({ ...c, unreadCount: c.unreadCount + 1 }));
    }

    case 'EDIT_MESSAGE': {
      const text = action.text.trim();
      if (!text) return state;
      return {
        ...state,
        messages: state.messages.map((m) => (m.id === action.id && m.text !== text ? { ...m, text, isEdited: true } : m)),
      };
    }

    case 'DELETE_MESSAGE': {
      const target = state.messages.find((m) => m.id === action.id);
      if (!target) return state;
      return {
        ...state,
        messages: state.messages.filter((m) => m.id !== action.id),
        media: state.media.filter((m) => m.id !== target.mediaId),
        conversations: state.conversations.map((c) =>
          c.pinnedMessageId === action.id ? { ...c, pinnedMessageId: undefined } : c,
        ),
      };
    }

    case 'REACT_TO_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((m) =>
          m.id === action.id ? { ...m, reactions: toggleReaction(m.reactions ?? [], action.emoji) } : m,
        ),
      };

    case 'PIN_MESSAGE':
      return updateConversations(state, [action.conversationId], (c) => ({ ...c, pinnedMessageId: action.messageId }));

    case 'SET_DRAFT':
      if ((state.drafts[action.conversationId] ?? '') === action.text) return state;
      return { ...state, drafts: { ...state.drafts, [action.conversationId]: action.text } };

    case 'CLEAR_HISTORY': {
      const cleared = (x: { conversationId: ID }) => x.conversationId !== action.conversationId;
      const dates = state.messages.filter((m) => m.conversationId === action.conversationId).map((m) => m.date);
      return updateConversations(
        {
          ...state,
          messages: state.messages.filter(cleared),
          media: state.media.filter(cleared),
          files: state.files.filter(cleared),
          links: state.links.filter(cleared),
        },
        [action.conversationId],
        (c) => ({ ...c, unreadCount: 0, pinnedMessageId: undefined, clearedAt: dates.length ? Math.max(...dates) : c.clearedAt }),
      );
    }

    case 'DELETE_CONVERSATIONS': {
      const kept = (x: { conversationId: ID }) => !action.ids.includes(x.conversationId);
      return {
        ...state,
        conversations: state.conversations.filter((c) => !action.ids.includes(c.id)),
        messages: state.messages.filter(kept),
        posts: state.posts.filter((p) => !action.ids.includes(p.channelId)),
        media: state.media.filter(kept),
        files: state.files.filter(kept),
        links: state.links.filter(kept),
        drafts: Object.fromEntries(Object.entries(state.drafts).filter(([id]) => !action.ids.includes(id))),
      };
    }

    case 'SET_PINNED':
      return updateConversations(state, action.ids, (c) => ({ ...c, pinned: action.pinned }));

    case 'SET_MUTED':
      return updateConversations(state, action.ids, (c) => ({ ...c, muted: action.muted }));

    case 'SET_READ':
      return updateConversations(state, action.ids, (c) => ({
        ...c,
        unreadCount: action.read ? 0 : Math.max(1, c.unreadCount),
      }));

    case 'SET_SIMULATE_REPLIES':
      return { ...state, simulateReplies: action.enabled };

    case 'MARK_MESSAGE_READ':
      return {
        ...state,
        messages: state.messages.map((m) => (m.id === action.id ? { ...m, status: 'read' } : m)),
      };

    case 'MARK_CONVERSATION_READ':
      // Nothing unread: keep the same object, so that no screen renders again.
      if (!state.conversations.some((c) => c.id === action.conversationId && c.unreadCount > 0)) return state;
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId && c.unreadCount > 0 ? { ...c, unreadCount: 0 } : c,
        ),
      };

    case 'TOGGLE_MUTE':
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.conversationId ? { ...c, muted: !c.muted } : c,
        ),
      };

    case 'ENSURE_PRIVATE_CHAT': {
      const id = `chat-${action.contactId}`;
      if (state.conversations.some((c) => c.id === id)) return state;
      const chat: PrivateChat = {
        id,
        kind: 'private',
        contactId: action.contactId,
        pinned: false,
        muted: false,
        unreadCount: 0,
        createdAt: action.date,
      };
      return { ...state, conversations: [...state.conversations, chat] };
    }

    case 'CREATE_GROUP': {
      const group: Group = {
        id: action.id,
        kind: 'group',
        title: action.title.trim(),
        description: '',
        memberIds: [...action.memberIds],
        adminIds: ['me'],
        ownerId: 'me',
        pinned: false,
        muted: false,
        unreadCount: 0,
        createdAt: action.date,
      };
      return {
        ...state,
        conversations: [...state.conversations, group],
        messages: [
          ...state.messages,
          {
            id: `${action.id}-created`,
            conversationId: action.id,
            senderId: 'me',
            text: `You created the group «${group.title}»`,
            date: action.date,
            status: 'read',
            isService: true,
          },
        ],
      };
    }

    case 'CREATE_CHANNEL': {
      const channel: Channel = {
        id: action.id,
        kind: 'channel',
        title: action.title.trim(),
        description: action.description.trim(),
        username: action.username,
        subscriberCount: 1,
        isOwner: true,
        pinned: false,
        muted: false,
        unreadCount: 0,
        createdAt: action.date,
      };
      // Fictional demonstration posts so reactions can be shown right away.
      const emptyReactions = () => [
        { emoji: '👍', count: 0, chosen: false },
        { emoji: '❤️', count: 0, chosen: false },
        { emoji: '🔥', count: 0, chosen: false },
      ];
      const demoPosts: ChannelPost[] = [
        {
          id: `${action.id}-p1`,
          channelId: action.id,
          text: `Welcome to ${channel.title}! This is the first post of the channel.`,
          date: action.date,
          views: 1,
          reactions: emptyReactions(),
        },
        {
          id: `${action.id}-p2`,
          channelId: action.id,
          text: 'A sample photo post (demo content).',
          mediaId: `${action.id}-md1`,
          date: action.date + 1000,
          views: 1,
          reactions: emptyReactions(),
        },
      ];
      return {
        ...state,
        conversations: [...state.conversations, channel],
        posts: [...state.posts, ...demoPosts],
        media: [
          ...state.media,
          {
            id: `${action.id}-md1`,
            conversationId: action.id,
            image: 'mountains',
            senderId: action.id,
            date: action.date + 1000,
            caption: 'A sample photo post (demo content).',
          },
        ],
      };
    }

    case 'TOGGLE_REACTION':
      return {
        ...state,
        posts: state.posts.map((p) => {
          if (p.id !== action.postId) return p;
          return {
            ...p,
            reactions: p.reactions.map((r) =>
              r.emoji === action.emoji
                ? { ...r, chosen: !r.chosen, count: r.count + (r.chosen ? -1 : 1) }
                : r,
            ),
          };
        }),
      };

    case 'ADD_POST': {
      const text = action.text.trim();
      if (!text && !action.photo) return state;
      return {
        ...state,
        media: action.photo
          ? [
              ...state.media,
              {
                id: action.photo.mediaId,
                conversationId: action.channelId,
                image: action.photo.image,
                senderId: action.channelId,
                date: action.date,
                caption: text || undefined,
              },
            ]
          : state.media,
        drafts: { ...state.drafts, [action.channelId]: '' },
        posts: [
          ...state.posts,
          {
            id: action.id,
            channelId: action.channelId,
            text,
            mediaId: action.photo?.mediaId,
            date: action.date,
            views: 1,
            reactions: [
              { emoji: '👍', count: 0, chosen: false },
              { emoji: '❤️', count: 0, chosen: false },
              { emoji: '🔥', count: 0, chosen: false },
            ],
          },
        ],
      };
    }

    default:
      return state;
  }
}
