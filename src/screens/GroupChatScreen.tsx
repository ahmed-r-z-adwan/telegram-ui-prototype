// Screen 12 — Group Chat
import React from 'react';
import { StyleSheet, View } from 'react-native';

import ChatView from '../components/ChatView';
import EmptyState from '../components/EmptyState';
import ScreenHeader from '../components/ScreenHeader';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { plural } from '../utils/format';
import { findConversation } from '../utils/selectors';

export default function GroupChatScreen({ navigation, route }: ScreenProps<'GroupChat'>) {
  const { conversationId } = route.params;
  const { data } = useAppData();
  const { colors } = useAppearance();
  const group = findConversation(data, conversationId);

  if (!group || group.kind !== 'group') {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Group" />
        <EmptyState icon="alert-circle-outline" title="Group not found" />
      </View>
    );
  }

  // Members + the current user.
  const memberCount = group.memberIds.length + 1;
  const online = data.contacts.filter((c) => group.memberIds.includes(c.id) && c.isOnline).length;

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={group.title}
        subtitle={`${plural(memberCount, 'member', 'members')}${online ? `, ${online} online` : ''}`}
        avatar={{ image: group.avatar, id: group.id }}
        onTitlePress={() => navigation.navigate('GroupInfo', { conversationId: group.id })}
      />
      <ChatView conversationId={group.id} isGroup />
    </View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
