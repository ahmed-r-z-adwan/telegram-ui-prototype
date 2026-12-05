// Screen 08 — Private Chat
import React from 'react';
import { StyleSheet, View } from 'react-native';

import ChatView from '../components/ChatView';
import EmptyState from '../components/EmptyState';
import ScreenHeader from '../components/ScreenHeader';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { findContact, findConversation, fullName } from '../utils/selectors';

export default function PrivateChatScreen({ navigation, route }: ScreenProps<'PrivateChat'>) {
  const { conversationId } = route.params;
  const { data } = useAppData();
  const { colors } = useAppearance();
  const conv = findConversation(data, conversationId);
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
        avatar={{ image: contact.avatar, id: contact.id }}
        onTitlePress={() => navigation.navigate('ContactProfile', { contactId: contact.id })}
      />
      <ChatView conversationId={conversationId} isGroup={false} />
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
