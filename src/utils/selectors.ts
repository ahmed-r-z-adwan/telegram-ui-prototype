/**
 * Pure "selector" functions that derive display data from AppData.
 * Keeping them here (instead of inside screens) guarantees that every
 * screen shows the same title, avatar and last message for an entity.
 */
import type {
  AppData,
  ChannelPost,
  Contact,
  Conversation,
  ID,
  Message,
} from '../models/types';

export function fullName(person: { firstName: string; lastName: string }): string {
  return `${person.firstName} ${person.lastName}`.trim();
}

export function findContact(data: AppData, id: ID): Contact | undefined {
  return data.contacts.find((c) => c.id === id);
}

export function findConversation(data: AppData, id: ID): Conversation | undefined {
  return data.conversations.find((c) => c.id === id);
}

/** Display name of a sender: "You" for the current user. */
export function senderName(data: AppData, senderId: ID): string {
  if (senderId === 'me') return fullName(data.me);
  const contact = findContact(data, senderId);
  if (contact) return fullName(contact);
  const conv = findConversation(data, senderId);
  return conv ? conversationTitle(data, conv) : 'Unknown';
}

export function conversationTitle(data: AppData, conv: Conversation): string {
  if (conv.kind === 'private') {
    const contact = findContact(data, conv.contactId);
    return contact ? fullName(contact) : 'Deleted Account';
  }
  return conv.title;
}

export function conversationAvatar(data: AppData, conv: Conversation): string | undefined {
  if (conv.kind === 'private') return findContact(data, conv.contactId)?.avatar;
  return conv.avatar;
}

export function messagesFor(data: AppData, conversationId: ID): Message[] {
  return data.messages
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => a.date - b.date);
}

export function postsFor(data: AppData, channelId: ID): ChannelPost[] {
  return data.posts.filter((p) => p.channelId === channelId).sort((a, b) => a.date - b.date);
}

export interface LastActivity {
  text: string;
  date: number;
  /** "You" / "Emma" prefix shown in group previews. */
  author?: string;
  isOutgoing: boolean;
  status?: Message['status'];
  hasPhoto: boolean;
  hasVoice?: boolean;
}

/** Latest message or channel post, used by the chat-list preview. */
export function lastActivity(data: AppData, conv: Conversation): LastActivity | undefined {
  if (conv.kind === 'channel') {
    const posts = postsFor(data, conv.id);
    const last = posts[posts.length - 1];
    if (!last) return undefined;
    return { text: last.text, date: last.date, isOutgoing: false, hasPhoto: !!last.mediaId };
  }
  const list = messagesFor(data, conv.id);
  const last = list[list.length - 1];
  if (!last) return undefined;
  const isOutgoing = last.senderId === 'me';
  let author: string | undefined;
  if (conv.kind === 'group' && !last.isService) {
    author = isOutgoing ? 'You' : findContact(data, last.senderId)?.firstName;
  }
  return {
    text: last.text,
    date: last.date,
    author,
    isOutgoing,
    status: last.status,
    hasPhoto: !!last.mediaId,
    hasVoice: !!last.voice,
  };
}

/** One-line description of a message: reply previews, pinned bar, forwards. */
export function messageSummary(message: Pick<Message, 'text' | 'mediaId' | 'voice'>): string {
  if (message.voice) return 'Voice message';
  if (message.mediaId) return message.text ? `🖼 ${message.text}` : 'Photo';
  return message.text;
}

/** Chat folders shown as tabs above the chat list. */
export type FolderKey = 'all' | 'personal' | 'groups' | 'channels';

const FOLDER_KIND: Record<Exclude<FolderKey, 'all'>, Conversation['kind']> = {
  personal: 'private',
  groups: 'group',
  channels: 'channel',
};

export function inFolder(conv: Conversation, folder: FolderKey): boolean {
  return folder === 'all' || conv.kind === FOLDER_KIND[folder];
}

/** Pinned first, then most recent activity first. */
export function sortedConversations(data: AppData): Conversation[] {
  const time = (c: Conversation) => lastActivity(data, c)?.date ?? c.clearedAt ?? c.createdAt;
  return [...data.conversations]
    .filter((c) => c.kind !== 'private' || c.clearedAt !== undefined || messagesFor(data, c.id).length > 0)
    .sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return time(b) - time(a);
    });
}

/** Stable ID of the private chat with a contact. */
export function privateChatId(contactId: ID): ID {
  return `chat-${contactId}`;
}

export function sortedContacts(contacts: Contact[]): Contact[] {
  return [...contacts].sort((a, b) => fullName(a).localeCompare(fullName(b)));
}

export interface SearchResults {
  chats: Conversation[];
  messages: Message[];
}

/**
 * Global search over the *current* state: conversation titles, usernames
 * and message / post text. Case-insensitive.
 */
export function search(data: AppData, query: string): SearchResults {
  const q = query.trim().toLowerCase();
  if (!q) return { chats: [], messages: [] };

  const chats = data.conversations.filter((c) => {
    if (conversationTitle(data, c).toLowerCase().includes(q)) return true;
    if (c.kind === 'private') return findContact(data, c.contactId)?.username.toLowerCase().includes(q) ?? false;
    if (c.kind === 'channel') return c.username.toLowerCase().includes(q);
    return false;
  });

  const fromMessages = data.messages.filter(
    (m) => !m.isService && m.text.toLowerCase().includes(q),
  );
  // Channel posts are shown as messages of that channel.
  const fromPosts: Message[] = data.posts
    .filter((p) => p.text.toLowerCase().includes(q))
    .map((p) => ({
      id: p.id,
      conversationId: p.channelId,
      senderId: p.channelId,
      text: p.text,
      date: p.date,
      status: 'read',
    }));

  const messages = [...fromMessages, ...fromPosts].sort((a, b) => b.date - a.date);
  return { chats, messages };
}
