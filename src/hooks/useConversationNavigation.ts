import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback } from 'react';

import { timestamp, useAppData } from '../context/AppDataContext';
import type { Conversation } from '../models/types';
import type { RootStackParamList } from '../navigation/types';
import { privateChatId } from '../utils/selectors';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** The chat screen that matches a conversation kind. */
export function chatRouteFor(conv: Conversation): 'PrivateChat' | 'GroupChat' | 'ChannelFeed' {
  if (conv.kind === 'group') return 'GroupChat';
  if (conv.kind === 'channel') return 'ChannelFeed';
  return 'PrivateChat';
}

/**
 * Helpers to open the correct chat screen for a conversation or contact.
 * `returnTo` goes back if the previous screen already shows that chat,
 * so "Send Message" on a profile never stacks duplicate chats.
 */
export function useConversationNavigation() {
  const navigation = useNavigation<Nav>();
  const { data, dispatch } = useAppData();

  const openConversation = useCallback(
    (conversationId: string) => {
      const conv = data.conversations.find((c) => c.id === conversationId);
      if (!conv) return;
      navigation.navigate(chatRouteFor(conv), { conversationId });
    },
    [data.conversations, navigation],
  );

  const openContactChat = useCallback(
    (contactId: string) => {
      dispatch({ type: 'ENSURE_PRIVATE_CHAT', contactId, date: timestamp() });
      navigation.navigate('PrivateChat', { conversationId: privateChatId(contactId) });
    },
    [dispatch, navigation],
  );

  const returnTo = useCallback(
    (route: 'PrivateChat' | 'GroupChat' | 'ChannelFeed', conversationId: string) => {
      const state = navigation.getState();
      const previous = state.routes[state.index - 1];
      const params = previous?.params as { conversationId?: string } | undefined;
      if (previous?.name === route && params?.conversationId === conversationId) {
        navigation.goBack();
      } else {
        navigation.push(route, { conversationId });
      }
    },
    [navigation],
  );

  return { openConversation, openContactChat, returnTo };
}
