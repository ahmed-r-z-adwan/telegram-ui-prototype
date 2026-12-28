/**
 * Shared TypeScript types for the whole prototype.
 * Every entity has a stable string `id`; screens receive IDs through
 * navigation params and look the entity up in shared state.
 */

export type ID = string;

/** The signed-in user is always referenced with this ID. */
export const ME: ID = 'me';

/** Keys of locally bundled images (see src/data/images.ts). */
export type ImageKey = string;

export interface User {
  id: ID;
  firstName: string;
  lastName: string;
  username: string;
  phone: string;
  avatar?: ImageKey;
  bio?: string;
}

export interface Contact extends User {
  /** e.g. "online", "last seen recently". */
  status: string;
  isOnline: boolean;
}

export type ConversationKind = 'private' | 'group' | 'channel';

interface ConversationBase {
  id: ID;
  kind: ConversationKind;
  pinned: boolean;
  muted: boolean;
  unreadCount: number;
  createdAt: number;
  /** Message shown in the "Pinned Message" bar under the chat header. */
  pinnedMessageId?: ID;
  /** Date of the last message before Clear History, so the empty chat keeps its place in the list. */
  clearedAt?: number;
}

export interface PrivateChat extends ConversationBase {
  kind: 'private';
  contactId: ID;
}

export interface Group extends ConversationBase {
  kind: 'group';
  title: string;
  description: string;
  avatar?: ImageKey;
  /** Contact IDs of members (the current user is always a member too). */
  memberIds: ID[];
  /** IDs (may include ME) of administrators. */
  adminIds: ID[];
  ownerId: ID;
}

export interface Channel extends ConversationBase {
  kind: 'channel';
  title: string;
  description: string;
  avatar?: ImageKey;
  /** Public link slug, shown as t.me/<username>. */
  username: string;
  subscriberCount: number;
  /** True when the current user created (and can post to) the channel. */
  isOwner: boolean;
}

export type Conversation = PrivateChat | Group | Channel;

export type MessageStatus = 'sending' | 'sent' | 'read';

/** A voice message. The prototype draws it but records and plays no sound. */
export interface VoiceNote {
  seconds: number;
  /** Bar heights from 0 to 1. */
  waveform: number[];
}

export interface Reaction {
  emoji: string;
  count: number;
  /** True when the current user has selected this reaction. */
  chosen: boolean;
}

export interface Message {
  id: ID;
  conversationId: ID;
  /** Contact ID, or ME for outgoing messages. */
  senderId: ID;
  text: string;
  /** Optional photo attached to the message (MediaItem id). */
  mediaId?: ID;
  date: number;
  status: MessageStatus;
  /** Service messages are centred notices such as "Group created". */
  isService?: boolean;
  /** ID of the message this one replies to. */
  replyToId?: ID;
  /** Name shown in "Forwarded from ...". */
  forwardedFrom?: string;
  isEdited?: boolean;
  reactions?: Reaction[];
  voice?: VoiceNote;
}

export interface ChannelPost {
  id: ID;
  channelId: ID;
  text: string;
  mediaId?: ID;
  date: number;
  views: number;
  reactions: Reaction[];
}

export interface MediaItem {
  id: ID;
  conversationId: ID;
  image: ImageKey;
  senderId: ID;
  date: number;
  caption?: string;
}

export interface SharedFile {
  id: ID;
  conversationId: ID;
  name: string;
  sizeLabel: string;
  date: number;
}

export interface SharedLink {
  id: ID;
  conversationId: ID;
  url: string;
  title: string;
  description: string;
  date: number;
}

export type ThemeMode = 'light' | 'dark';

export type AccentKey = 'blue' | 'cyan' | 'green' | 'violet' | 'pink' | 'orange';

export interface AppearanceSettings {
  theme: ThemeMode;
  accent: AccentKey;
  /** Message text size in points (Telegram default is 16). */
  textSize: number;
}

export interface Session {
  isSignedIn: boolean;
  /** Full international number entered on the Phone Number screen. */
  phone: string;
}

/** All mutable application data, kept in one Context and persisted. */
export interface AppData {
  session: Session;
  me: User;
  contacts: Contact[];
  conversations: Conversation[];
  messages: Message[];
  posts: ChannelPost[];
  media: MediaItem[];
  files: SharedFile[];
  links: SharedLink[];
  /** Unsent composer text per conversation ("Draft: ..." in the chat list). */
  drafts: Record<ID, string>;
  /** Contacts answer sent messages after a short "typing..." (Settings > Demo). */
  simulateReplies: boolean;
}
