/**
 * Route names and their parameters. Screens receive entity IDs only;
 * the entity itself is always read from shared state.
 *
 * Two navigators: the four main tabs live inside the "Main" screen of the
 * native stack, and every other screen is pushed above them.
 */
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { Origin } from '../utils/measure';

export type SharedTab = 'media' | 'files' | 'links';

export type MainTabParamList = {
  ChatList: undefined;
  Contacts: undefined;
  Settings: undefined;
  MyProfile: undefined;
};

export type RootStackParamList = {
  // Sign-in flow (screens 01-03)
  Welcome: undefined;
  PhoneNumber: undefined;
  Verification: { phone: string };
  // Main app
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Search: undefined;
  NewMessage: undefined;
  PrivateChat: { conversationId: string };
  ContactProfile: { contactId: string };
  SharedMedia: { conversationId: string; tab?: SharedTab };
  /** `origin` is where the tapped photo was, so the viewer can grow out of it. */
  MediaViewer: { conversationId: string; mediaId: string; origin?: Origin };
  GroupChat: { conversationId: string };
  GroupInfo: { conversationId: string };
  SelectMembers: undefined;
  GroupDetails: { memberIds: string[] };
  ChannelFeed: { conversationId: string };
  ChannelInfo: { conversationId: string };
  NewChannel: undefined;
  ChatAppearance: undefined;
};

export type ScreenProps<T extends keyof RootStackParamList> = NativeStackScreenProps<RootStackParamList, T>;

export type TabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  NativeStackScreenProps<RootStackParamList>
>;
