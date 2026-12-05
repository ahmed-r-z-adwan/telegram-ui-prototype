// Screen 04 — Chat List
import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import ConversationListItem from '../components/ConversationListItem';
import FloatingActionButton from '../components/FloatingActionButton';
import ScreenHeader from '../components/ScreenHeader';
import SideMenu from '../components/SideMenu';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { ScreenProps } from '../navigation/types';
import { conversationAvatar, conversationTitle, findContact, lastActivity, sortedConversations } from '../utils/selectors';

export default function ChatListScreen({ navigation }: ScreenProps<'ChatList'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { openConversation } = useConversationNavigation();
  const [menuOpen, setMenuOpen] = useState(false);

  const conversations = useMemo(() => sortedConversations(data), [data]);

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Telegram"
        leftAction={{ icon: 'menu', label: 'Open menu', onPress: () => setMenuOpen(true) }}
        actions={[{ icon: 'search', label: 'Search', onPress: () => navigation.navigate('Search') }]}
      />
      <FlatList
        data={conversations}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <ConversationListItem
            conversation={item}
            title={conversationTitle(data, item)}
            avatar={conversationAvatar(data, item)}
            last={lastActivity(data, item)}
            online={item.kind === 'private' && !!findContact(data, item.contactId)?.isOnline}
            onPress={() => openConversation(item.id)}
          />
        )}
        contentContainerStyle={styles.list}
      />
      <FloatingActionButton icon="pencil" label="New message" onPress={() => navigation.navigate('NewMessage')} />
      <SideMenu
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        items={[
          { icon: 'people-outline', label: 'New Group', onPress: () => navigation.navigate('SelectMembers') },
          { icon: 'megaphone-outline', label: 'New Channel', onPress: () => navigation.navigate('NewChannel') },
          { icon: 'person-outline', label: 'Contacts', onPress: () => navigation.navigate('Contacts') },
          { icon: 'settings-outline', label: 'Settings', onPress: () => navigation.navigate('Settings') },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingBottom: 96 },
});
