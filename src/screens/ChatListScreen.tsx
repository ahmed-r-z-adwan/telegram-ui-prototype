// Screen 04 — Chat List (folder tabs, selection mode, drawer)
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, FlatList, NativeScrollEvent, NativeSyntheticEvent, StyleSheet, View } from 'react-native';

import ConversationListItem from '../components/ConversationListItem';
import EmptyState from '../components/EmptyState';
import FloatingActionButton from '../components/FloatingActionButton';
import ScreenHeader from '../components/ScreenHeader';
import SideMenu from '../components/SideMenu';
import TabPager, { TabItem } from '../components/TabPager';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useChatSimulator } from '../context/ChatSimulatorContext';
import { useDialog } from '../context/DialogContext';
import { removeLabel } from '../hooks/useChatMenu';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { Conversation } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { plural } from '../utils/format';
import { hapticImpact } from '../utils/haptics';
import {
  conversationAvatar,
  conversationTitle,
  findContact,
  FolderKey,
  inFolder,
  lastActivity,
  sortedConversations,
} from '../utils/selectors';

const FOLDERS: { key: FolderKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'personal', label: 'Personal' },
  { key: 'groups', label: 'Groups' },
  { key: 'channels', label: 'Channels' },
];

export default function ChatListScreen({ navigation }: ScreenProps<'ChatList'>) {
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const { typing } = useChatSimulator();
  const showDialog = useDialog();
  const { openConversation } = useConversationNavigation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [fabHidden, setFabHidden] = useState(false);
  const lastOffset = useRef(0);

  const conversations = useMemo(() => sortedConversations(data), [data]);

  // Folder counters: chats with something unread, muted chats excluded.
  const tabs = useMemo<TabItem<FolderKey>[]>(
    () => FOLDERS.map((f) => ({ ...f, badge: conversations.filter((c) => inFolder(c, f.key) && c.unreadCount > 0 && !c.muted).length })),
    [conversations],
  );

  // --- Selection mode (long press on a chat) ----------------------------------
  const selecting = selected.length > 0;
  const chosen = conversations.filter((c) => selected.includes(c.id));
  const clearSelection = useCallback(() => setSelected([]), []);
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  useEffect(() => {
    if (!selecting) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      clearSelection();
      return true;
    });
    return () => sub.remove();
  }, [selecting, clearSelection]);

  const apply = (action: () => void) => {
    action();
    clearSelection();
  };
  const allPinned = chosen.every((c) => c.pinned);
  const allMuted = chosen.every((c) => c.muted);
  const anyUnread = chosen.some((c) => c.unreadCount > 0);

  const confirmRemove = () => {
    const one = chosen.length === 1 ? chosen[0] : undefined;
    const heading = one ? removeLabel(one) : `Delete ${plural(chosen.length, 'chat', 'chats')}`;
    showDialog({
      title: heading,
      message: one ? `Remove “${conversationTitle(data, one)}” from your chats?` : 'Remove the selected chats from your list?',
      action: heading.split(' ')[0],
      danger: true,
      onConfirm: () => apply(() => dispatch({ type: 'DELETE_CONVERSATIONS', ids: selected })),
    });
  };

  // The compose button leaves while scrolling down and returns on the way up.
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const delta = y - lastOffset.current;
    if (Math.abs(delta) < 6) return;
    lastOffset.current = y;
    setFabHidden(delta > 0 && y > 20);
  };

  const typingIn = (c: Conversation) => {
    const contactId = typing[c.id];
    if (!contactId) return undefined;
    return { name: c.kind === 'group' ? findContact(data, contactId)?.firstName : undefined };
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      {/* Own layer, so the raised app bar can never be drawn above the drawer. */}
      <View style={styles.flex} collapsable={false}>
        <TabPager
          tabs={tabs}
          locked={selecting}
          onChange={() => setFabHidden(false)}
          renderHeader={(tabBar) =>
            selecting ? (
              <ScreenHeader
                title={`${selected.length}`}
                leftAction={{ icon: 'close', label: 'Cancel selection', onPress: clearSelection }}
                actions={[
                  {
                    icon: allPinned ? 'mci:pin-off-outline' : 'mci:pin-outline',
                    label: allPinned ? 'Unpin' : 'Pin',
                    onPress: () => apply(() => dispatch({ type: 'SET_PINNED', ids: selected, pinned: !allPinned })),
                  },
                  {
                    icon: allMuted ? 'volume-high-outline' : 'volume-mute-outline',
                    label: allMuted ? 'Unmute' : 'Mute',
                    onPress: () => apply(() => dispatch({ type: 'SET_MUTED', ids: selected, muted: !allMuted })),
                  },
                  { icon: 'trash-outline', label: 'Delete', onPress: confirmRemove },
                ]}
                menu={[
                  {
                    icon: anyUnread ? 'checkmark-done-outline' : 'mci:message-badge-outline',
                    label: anyUnread ? 'Mark as Read' : 'Mark as Unread',
                    onPress: () => apply(() => dispatch({ type: 'SET_READ', ids: selected, read: anyUnread })),
                  },
                ]}
              >
                {tabBar}
              </ScreenHeader>
            ) : (
              <ScreenHeader
                title="Telegram"
                leftAction={{ icon: 'menu', label: 'Open menu', onPress: () => setMenuOpen(true) }}
                actions={[{ icon: 'search', label: 'Search', onPress: () => navigation.navigate('Search') }]}
              >
                {tabBar}
              </ScreenHeader>
            )
          }
          renderPage={(folder) => (
            <FlatList
              data={conversations.filter((c) => inFolder(c, folder))}
              keyExtractor={(c) => c.id}
              onScroll={onScroll}
              scrollEventThrottle={32}
              contentContainerStyle={styles.list}
              ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No chats here" message="Chats of this folder will appear here." />}
              renderItem={({ item }) => (
                <ConversationListItem
                  conversation={item}
                  title={conversationTitle(data, item)}
                  avatar={conversationAvatar(data, item)}
                  last={lastActivity(data, item)}
                  online={item.kind === 'private' && !!findContact(data, item.contactId)?.isOnline}
                  draft={data.drafts[item.id]}
                  typing={typingIn(item)}
                  selected={selected.includes(item.id)}
                  onPress={() => (selecting ? toggle(item.id) : openConversation(item.id))}
                  onLongPress={() => {
                    hapticImpact();
                    toggle(item.id);
                  }}
                />
              )}
            />
          )}
        />
        <FloatingActionButton icon="pencil" label="New message" hidden={fabHidden || selecting} onPress={() => navigation.navigate('NewMessage')} />
      </View>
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
  list: { paddingBottom: 96, flexGrow: 1 },
});
