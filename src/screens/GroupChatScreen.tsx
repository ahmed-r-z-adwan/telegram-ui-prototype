// Screen 12 — Group Chat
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
import { plural } from '../utils/format';
import { findContact, findConversation } from '../utils/selectors';

export default function GroupChatScreen({ navigation, route }: ScreenProps<'GroupChat'>) {
  const { conversationId } = route.params;
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { typing } = useChatSimulator();
  const group = findConversation(data, conversationId);
  const menu = useChatMenu(group);
  const typingId = typing[conversationId];
  const typist = typingId ? findContact(data, typingId) : undefined;

  if (!group || group.kind !== 'group') {
    return (
      <GlassScreen background={colors.background} header={<ScreenHeader title="Group" />}>
        <EmptyState icon="alert-circle-outline" title="Group not found" />
      </GlassScreen>
    );
  }

  // Members + the current user.
  const memberCount = group.memberIds.length + 1;
  const online = data.contacts.filter((c) => group.memberIds.includes(c.id) && c.isOnline).length;

  return (
    <ChatView
      key={group.id}
      conversationId={group.id}
      isGroup
      header={
        <ScreenHeader
          title={group.title}
          subtitle={`${plural(memberCount, 'member', 'members')}${online ? `, ${online} online` : ''}`}
          subtitleNode={typist ? <TypingLabel name={typist.firstName} color={colors.primary} style={styles.typing} /> : undefined}
          menu={menu}
          avatar={{ image: group.avatar, id: group.id }}
          onTitlePress={() => navigation.navigate('GroupInfo', { conversationId: group.id })}
        />
      }
    />
  );
}

const styles = StyleSheet.create({ typing: { fontSize: 13.5 } });
