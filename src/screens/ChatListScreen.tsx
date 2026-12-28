// Screen 04 — Chat List (floating search, folder tabs, selection mode)
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler, FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  interpolate,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import Avatar from '../components/Avatar';
import ConversationListItem from '../components/ConversationListItem';
import EmptyState from '../components/EmptyState';
import FloatingActionButton from '../components/FloatingActionButton';
import { EdgeFade, Glass, HEADER_HEIGHT, useHeaderSpace } from '../components/Glass';
import Icon from '../components/Icon';
import ScalePressable from '../components/ScalePressable';
import { GlassButton, HeaderAction, HeaderMenu } from '../components/ScreenHeader';
import TabPager, { TAB_CAPSULE_SPACE, TabItem } from '../components/TabPager';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useChatSimulator } from '../context/ChatSimulatorContext';
import { useDialog } from '../context/DialogContext';
import { TAB_BAR_HEIGHT, TAB_BAR_MARGIN, useTabBar, useTabBarSpace } from '../context/TabBarContext';
import { useThemeReveal } from '../context/ThemeRevealContext';
import { removeLabel } from '../hooks/useChatMenu';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import { useGlassScroll } from '../hooks/useGlassScroll';
import type { Conversation } from '../models/types';
import type { TabScreenProps } from '../navigation/types';
import { plural } from '../utils/format';
import { hapticImpact } from '../utils/haptics';
import {
  conversationAvatar,
  conversationTitle,
  findContact,
  FolderKey,
  fullName,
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

export default function ChatListScreen({ navigation }: TabScreenProps<'ChatList'>) {
  const { data, dispatch } = useAppData();
  const { colors, settings } = useAppearance();
  const { switchTheme } = useThemeReveal();
  const { setHidden: setTabBarHidden } = useTabBar();
  const tabBarSpace = useTabBarSpace();
  const headerSpace = useHeaderSpace(SEARCH_SPACE + TAB_CAPSULE_SPACE);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { typing } = useChatSimulator();
  const showDialog = useDialog();
  const { openConversation } = useConversationNavigation();
  const [selected, setSelected] = useState<string[]>([]);
  const [fabHidden, setFabHidden] = useState(false);
  /** 1 = the title row is folded away and only search and folders stay. */
  const folded = useSharedValue(0);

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

  useEffect(() => setTabBarHidden(selecting), [selecting, setTabBarHidden]);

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


  const typingIn = (c: Conversation) => {
    const contactId = typing[c.id];
    if (!contactId) return undefined;
    return { name: c.kind === 'group' ? findContact(data, contactId)?.firstName : undefined };
  };

  const renderRow = ({ item }: { item: Conversation }) => (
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
  );

  const titleRow = useAnimatedStyle(() => ({
    opacity: interpolate(folded.get(), [0, 0.7], [1, 0], 'clamp'),
    transform: [{ translateY: folded.get() * -FOLD }, { scale: 1 - folded.get() * 0.06 }],
  }));
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: folded.get() * -FOLD }] }));

  const selectionActions: HeaderAction[] = [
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
  ];
  const dark = settings.theme === 'dark';
  const me = fullName(data.me);

  const renderHeader = (tabBar: React.ReactNode) => (
    <View style={{ paddingTop: insets.top }} pointerEvents="box-none">
      <Animated.View style={[styles.fade, lift]} pointerEvents="none">
        <EdgeFade edge="top" height={headerSpace + FOLD} color={colors.background} />
      </Animated.View>

      {selecting ? (
        <Animated.View key="selection" entering={FadeIn.duration(160)} exiting={FadeOut.duration(100)} style={styles.bar}>
          <GlassButton icon="close" label="Cancel selection" onPress={clearSelection} />
          <Text style={[styles.count, { color: colors.headerText }]}>{selected.length}</Text>
          <Glass radius={23} style={styles.actions}>
            {selectionActions.map((a) => (
              <ScalePressable key={a.label} onPress={a.onPress} depth={0.16} style={styles.action} accessibilityLabel={a.label}>
                <Icon name={a.icon} size={23} color={colors.headerText} />
              </ScalePressable>
            ))}
            <HeaderMenu
              items={[
                {
                  icon: anyUnread ? 'checkmark-done-outline' : 'mci:message-badge-outline',
                  label: anyUnread ? 'Mark as Read' : 'Mark as Unread',
                  onPress: () => apply(() => dispatch({ type: 'SET_READ', ids: selected, read: anyUnread })),
                },
              ]}
            />
          </Glass>
        </Animated.View>
      ) : (
        <Animated.View key="title" entering={FadeIn.duration(160)}>
          <Animated.View style={[styles.bar, titleRow]}>
          <ScalePressable onPress={() => navigation.navigate('MyProfile')} accessibilityLabel="My profile" style={[styles.ring, { borderColor: RING }]}>
            <Avatar image={data.me.avatar} id="me" name={me} size={32} />
          </ScalePressable>
          <Text style={[styles.brand, { color: colors.headerText }]} accessibilityRole="header">
            Telegram
          </Text>
          <HeaderMenu
            items={[
              {
                icon: dark ? 'sunny-outline' : 'moon-outline',
                label: dark ? 'Day Mode' : 'Night Mode',
                // The new theme spreads from the menu button.
                onPress: () => switchTheme(dark ? 'light' : 'dark', { x: width - 26, y: insets.top + HEADER_HEIGHT / 2 }),
              },
              { icon: 'person-outline', label: 'Contacts', startsGroup: true, onPress: () => navigation.navigate('Contacts') },
              { icon: 'people-outline', label: 'New Group', startsGroup: true, onPress: () => navigation.navigate('SelectMembers') },
              { icon: 'megaphone-outline', label: 'New Channel', onPress: () => navigation.navigate('NewChannel') },
            ]}
          />
          </Animated.View>
        </Animated.View>
      )}

      <Animated.View style={lift} pointerEvents="box-none">
        <View style={styles.searchRow}>
          <ScalePressable onPress={() => navigation.navigate('Search')} disabled={selecting} depth={0.02} accessibilityLabel="Search chats">
            <Glass radius={20} tone="field" style={styles.search}>
              <Icon name="search" size={19} color={colors.textSecondary} />
              <Text style={[styles.searchText, { color: colors.textSecondary }]}>Search Chats</Text>
            </Glass>
          </ScalePressable>
        </View>
        {tabBar}
      </Animated.View>
    </View>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <TabPager
          tabs={tabs}
          locked={selecting}
          onChange={() => {
            setFabHidden(false);
            folded.set(withTiming(0, FOLD_TIME));
          }}
          fadeHeight={0}
          renderHeader={renderHeader}
          overlay={
            <FloatingActionButton
              icon="mci:message-plus"
              label="New message"
              lift={TAB_BAR_HEIGHT + TAB_BAR_MARGIN}
              hidden={fabHidden || selecting}
              onPress={() => navigation.navigate('NewMessage')}
            />
          }
          renderPage={(folder) => (
            <FolderList
              chats={conversations.filter((c) => inFolder(c, folder))}
              space={{ top: headerSpace, bottom: tabBarSpace + 12 }}
              folded={folded}
              canFold={!selecting}
              onDirection={setFabHidden}
              renderItem={renderRow}
            />
          )}
        />
    </View>
  );
}

interface FolderListProps {
  chats: Conversation[];
  space: { top: number; bottom: number };
  folded: SharedValue<number>;
  /** The header stays open while chats are being selected. */
  canFold: boolean;
  /** true while the list moves down, false on the way up. */
  onDirection: (down: boolean) => void;
  renderItem: (row: { item: Conversation }) => React.ReactElement;
}

/**
 * The chats of one folder. The title row and the compose button leave while
 * scrolling down and return on the way up. This is decided on the UI thread;
 * React only hears about it when the direction changes.
 */
function FolderList({ chats, space, folded, canFold, onDirection, renderItem }: FolderListProps) {
  const { ref, offset } = useGlassScroll<FlatList<Conversation>>();
  const turn = useSharedValue(0);
  const goingDown = useSharedValue(false);

  useAnimatedReaction(
    () => offset.get(),
    (y, before) => {
      if (before === null || Math.abs(y - turn.get()) < 6) return;
      const down = y > turn.get() && y > 40;
      turn.set(y);
      if (down === goingDown.get()) return;
      goingDown.set(down);
      folded.set(withTiming(down && canFold ? 1 : 0, FOLD_TIME));
      scheduleOnRN(onDirection, down);
    },
  );

  return (
    <FlatList
      ref={ref}
      data={chats}
      keyExtractor={(c) => c.id}
      contentContainerStyle={[styles.list, { paddingTop: space.top, paddingBottom: space.bottom }]}
      scrollIndicatorInsets={{ top: space.top }}
      ListEmptyComponent={<EmptyState icon="chatbubbles-outline" title="No chats here" message="Chats of this folder will appear here." />}
      renderItem={renderItem}
    />
  );
}

/** Search pill and the air below it. */
const SEARCH_SPACE = 48;
/** Distance the header moves up when its title row is folded away. */
const FOLD = 52;
const FOLD_TIME = { duration: 240 };
/** Green story ring around the photo in the title, as on the reference phone. */
const RING = '#43C25B';

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { flexGrow: 1 },
  fade: { position: 'absolute', top: -FOLD, left: 0, right: 0 },
  bar: { height: HEADER_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingLeft: 12, paddingRight: 6 },
  ring: { width: 38, height: 38, borderRadius: 19, borderWidth: 1.8, alignItems: 'center', justifyContent: 'center' },
  brand: { flex: 1, fontSize: 21, fontWeight: '700', marginLeft: 11 },
  count: { flex: 1, fontSize: 20, fontWeight: '600', marginLeft: 14 },
  actions: { height: 46, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  action: { width: 40, height: 46, alignItems: 'center', justifyContent: 'center' },
  searchRow: { height: SEARCH_SPACE, paddingHorizontal: 12 },
  search: { height: 40, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13 },
  searchText: { fontSize: 16, marginLeft: 8 },
});
