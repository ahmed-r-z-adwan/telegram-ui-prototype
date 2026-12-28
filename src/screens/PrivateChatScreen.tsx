// Screen 08 — Private Chat
import React from 'react';
import { StyleSheet } from 'react-native';

import ChatView from '../components/ChatView';
import EmptyState from '../components/EmptyState';
import { GlassScreen } from '../components/Glass';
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
      <GlassScreen background={colors.background} header={<ScreenHeader title="Chat" />}>
        <EmptyState icon="alert-circle-outline" title="Chat not found" />
      </GlassScreen>
    );
  }

  return (
    // The key gives every chat its own composer, scroll position and draft.
    <ChatView
      key={conversationId}
      conversationId={conversationId}
      isGroup={false}
      header={
        <ScreenHeader
          title={fullName(contact)}
          subtitle={contact.status}
          subtitleNode={typing[conversationId] ? <TypingLabel color={colors.primary} style={styles.typing} /> : undefined}
          menu={menu}
          avatar={{ image: contact.avatar, id: contact.id }}
          onTitlePress={() => navigation.navigate('ContactProfile', { contactId: contact.id })}
        />
      }
    />
  );
}

const styles = StyleSheet.create({ typing: { fontSize: 13.5 } });
