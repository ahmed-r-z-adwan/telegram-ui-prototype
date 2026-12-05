/**
 * All changes to shared application data go through this reducer.
 * It is a pure function (state + action -> new state), so it is easy to
 * explain and is covered by tests in tests/reducer.test.mjs.
 */
import type { AppData, Channel, ChannelPost, Group, ID, PrivateChat } from '../models/types';

export type AppAction =
  | { type: 'HYDRATE'; data: AppData }
  | { type: 'SIGN_IN'; phone: string }
  | { type: 'SIGN_OUT' }
  | { type: 'SEND_MESSAGE'; conversationId: ID; id: ID; text: string; date: number }
  | { type: 'MARK_MESSAGE_READ'; id: ID }
  | { type: 'MARK_CONVERSATION_READ'; conversationId: ID }
  | { type: 'TOGGLE_MUTE'; conversationId: ID }
  | { type: 'ENSURE_PRIVATE_CHAT'; contactId: ID; date: number }
  | { type: 'CREATE_GROUP'; id: ID; title: string; memberIds: ID[]; date: number }
  | { type: 'CREATE_CHANNEL'; id: ID; title: string; description: string; username: string; date: number }
  | { type: 'TOGGLE_REACTION'; postId: ID; emoji: string }
  | { type: 'ADD_POST'; channelId: ID; id: ID; text: string; date: number };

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
          },
        ],
      };
    }

    case 'MARK_MESSAGE_READ':
      return {
        ...state,
        messages: state.messages.map((m) => (m.id === action.id ? { ...m, status: 'read' } : m)),
      };

    case 'MARK_CONVERSATION_READ':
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
      if (!text) return state;
      return {
        ...state,
        posts: [
          ...state.posts,
          {
            id: action.id,
            channelId: action.channelId,
            text,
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
