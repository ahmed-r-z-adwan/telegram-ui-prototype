// Screen 08 — Private Chat
import React from 'react';
import { StyleSheet, View } from 'react-native';

import ChatView from '../components/ChatView';
import EmptyState from '../components/EmptyState';
import ScreenHeader from '../components/ScreenHeader';
import TypingLabel from '../components/TypingLabel';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useChatSimulator } from '../context/ChatSimulatorContext';
import { useChatMenu } from '../hooks/useChatMenu';
import type { ScreenProps } from '../navigation/types';
import { findContact, findConversation, fullName } from '../utils/selectors';

export default function PrivateChatScreen({ navigation, route }: ScreenProps<'PrivateChat'>) {
  const { conversationId } = route.params;
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { typing } = useChatSimulator();
  const conv = findConversation(data, conversationId);
  const menu = useChatMenu(conv);
  const contact = conv?.kind === 'private' ? findContact(data, conv.contactId) : undefined;

  if (!conv || !contact) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Chat" />
        <EmptyState icon="alert-circle-outline" title="Chat not found" />
      </View>
    );
  }

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={fullName(contact)}
        subtitle={contact.status}
        subtitleNode={typing[conversationId] ? <TypingLabel color={colors.headerText} style={styles.typing} /> : undefined}
        menu={menu}
        avatar={{ image: contact.avatar, id: contact.id }}
        onTitlePress={() => navigation.navigate('ContactProfile', { contactId: contact.id })}
      />
      {/* The key gives every chat its own composer, scroll position and draft. */}
      <ChatView key={conversationId} conversationId={conversationId} isGroup={false} />
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 }, typing: { fontSize: 14 } });
