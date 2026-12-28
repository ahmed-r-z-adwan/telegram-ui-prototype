/**
 * Route names and their parameters. Screens receive entity IDs only;
 * the entity itself is always read from shared state.
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Origin } from '../utils/measure';

export type RootStackParamList = {
  // Sign-in flow (screens 01-03)
  Welcome: undefined;
  PhoneNumber: undefined;
  Verification: { phone: string };
  // Main app
  ChatList: undefined;
  Search: undefined;
  Contacts: undefined;
  NewMessage: undefined;
  PrivateChat: { conversationId: string };
  ContactProfile: { contactId: string };
  SharedMedia: { conversationId: string };
  /** `origin` is where the tapped photo was, so the viewer can grow out of it. */
  MediaViewer: { conversationId: string; mediaId: string; origin?: Origin };
  GroupChat: { conversationId: string };
  GroupInfo: { conversationId: string };
  SelectMembers: undefined;
  GroupDetails: { memberIds: string[] };
  ChannelFeed: { conversationId: string };
  ChannelInfo: { conversationId: string };
  NewChannel: undefined;
  Settings: undefined;
  ChatAppearance: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;
