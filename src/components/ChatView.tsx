/**
 * Message list + composer shared by Private Chat and Group Chat, both drawn
 * inside <ChatFrame>, where the header and the composer float above the list.
 * Builds a list of date separators and MessageBubbles from shared state and
 * connects them to the actions: reply, react, copy, forward, pin, edit, delete.
 */
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import * as Clipboard from 'expo-clipboard';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppState,
  FlatList,
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, { FadeInDown, LayoutAnimationConfig, useAnimatedReaction, ZoomIn, ZoomOut } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { Outgoing, useChatSimulator } from '../context/ChatSimulatorContext';
import { useDialog } from '../context/DialogContext';
import { getImage } from '../data/images';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import { useGlassScroll } from '../hooks/useGlassScroll';
import type { Message } from '../models/types';
import type { RootStackParamList } from '../navigation/types';
import { nameColorForId } from '../theme/colors';
import { QUICK_REACTIONS } from '../utils/emoji';
import { formatDayLabel, isSameDay } from '../utils/format';
import { hapticImpact } from '../utils/haptics';
import { measurePressed } from '../utils/measure';
import { findContact, findConversation, fullName, messagesFor, messageSummary, senderName } from '../utils/selectors';
import Avatar from './Avatar';
import { CellPlaces, GradientCell, GradientListContext } from './BubbleFill';
import ChatFrame from './ChatFrame';
import DateSeparator from './DateSeparator';
import ForwardSheet from './ForwardSheet';
import { Glass } from './Glass';
import MessageBubble from './MessageBubble';
import MessageComposer, { ComposerContext } from './MessageComposer';
import PinnedMessageBar from './PinnedMessageBar';
import PopupMenu, { PopupItem } from './PopupMenu';
import { SwipeRow, SwipeToReplyArea } from './SwipeToReply';

type ListItem =
  | { type: 'date'; key: string; label: string }
  | { type: 'message'; key: string; message: Message; firstOfRun: boolean; lastOfRun: boolean };

interface Props {
  conversationId: string;
  isGroup: boolean;
  /** Floating app bar of the chat. */
  header: React.ReactNode;
}

const DOUBLE_TAP_MS = 230;
const DEFAULT_REACTION = '❤️';

export default function ChatView({ conversationId, isGroup, header }: Props) {
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const showDialog = useDialog();
  const { send, setActiveChat } = useChatSimulator();
  const { openConversation } = useConversationNavigation();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { ref: listRef, offset: scroll } = useGlassScroll<FlatList<ListItem>>();

  const [context, setContext] = useState<ComposerContext | undefined>(undefined);
  const [menu, setMenu] = useState<{ message: Message; x: number; y: number } | null>(null);
  const [forwarding, setForwarding] = useState<Message | null>(null);
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const lastTap = useRef<{ id: string; at: number } | null>(null);
  const menuTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const jumpTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Messages that arrive while the chat is open slide in; older ones do not.
  const [openedAt] = useState(() => Date.now());

  const conversation = findConversation(data, conversationId);
  const messages = useMemo(() => messagesFor(data, conversationId), [data, conversationId]);
  const byId = useMemo(() => new Map(messages.map((m) => [m.id, m])), [messages]);
  const pinned = conversation?.pinnedMessageId ? byId.get(conversation.pinnedMessageId) : undefined;

  // While the chat is on screen it counts as read and answers are not "unread".
  useFocusEffect(
    useCallback(() => {
      setActiveChat(conversationId);
      dispatch({ type: 'MARK_CONVERSATION_READ', conversationId });
      return () => setActiveChat(null);
    }, [conversationId, dispatch, setActiveChat]),
  );

  // Build chronological items with date separators, then reverse for the
  // inverted FlatList (newest message at the bottom, next to the composer).
  const items = useMemo<ListItem[]>(() => {
    const list: ListItem[] = [];
    messages.forEach((m, i) => {
      const prev = messages[i - 1];
      const next = messages[i + 1];
      const joins = (other?: Message) =>
        !!other && other.senderId === m.senderId && isSameDay(other.date, m.date) && !other.isService;
      if (!prev || !isSameDay(prev.date, m.date)) {
        list.push({ type: 'date', key: `d-${m.id}`, label: formatDayLabel(m.date) });
      }
      list.push({ type: 'message', key: m.id, message: m, firstOfRun: !joins(prev), lastOfRun: !joins(next) });
    });
    return list.reverse();
  }, [messages]);

  // --- Scroll position: the round "down" button and its counter --------------
  const [scrolledUp, setScrolledUp] = useState(false);
  const [seenCount, setSeenCount] = useState(messages.length);
  if (!scrolledUp && seenCount !== messages.length) setSeenCount(messages.length);
  const newBelow = scrolledUp ? Math.max(0, messages.length - seenCount) : 0;

  // Runs on the UI thread: gradient bubbles need the position in every frame.
  const { height } = useWindowDimensions();
  useAnimatedReaction(
    () => scroll.get() > 260,
    (up, before) => {
      if (before !== null && up !== before) scheduleOnRN(setScrolledUp, up);
    },
  );
  const [listHeight, setListHeight] = useState(height);
  const [places] = useState<CellPlaces>(() => new Map());
  const gradientList = useMemo(() => ({ scroll, height: listHeight, places }), [scroll, listHeight, places]);
  const scrollToEnd = () => listRef.current?.scrollToOffset({ offset: 0, animated: true });

  // The newest touch wins: it cancels a menu or a jump that is still waiting.
  const cancelWaiting = useCallback(() => {
    clearTimeout(menuTimer.current);
    clearTimeout(jumpTimer.current);
  }, []);
  useFocusEffect(useCallback(() => cancelWaiting, [cancelWaiting]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', cancelWaiting);
    return () => sub.remove();
  }, [cancelWaiting]);

  const goToMessage = (id: string) => {
    const index = items.findIndex((i) => i.key === id);
    if (index < 0) return;
    listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
    setHighlighted(id);
    setTimeout(() => setHighlighted((h) => (h === id ? null : h)), 1400);
  };

  // --- Actions -----------------------------------------------------------------
  const submit = (message: Outgoing) => {
    send(conversationId, message, context?.mode === 'reply' ? { replyToId: context.messageId } : undefined);
    setContext(undefined);
    scrollToEnd();
  };

  const sendText = (text: string) => {
    if (context?.mode === 'edit') {
      dispatch({ type: 'EDIT_MESSAGE', id: context.messageId, text });
      setContext(undefined);
    } else {
      submit({ kind: 'text', text });
    }
  };

  const startReply = (m: Message) =>
    setContext({ mode: 'reply', messageId: m.id, title: `Reply to ${senderName(data, m.senderId)}`, text: messageSummary(m) });

  // The list is upside down: its content is measured from the newest message up.
  const rowAt = (y: number) => {
    const fromBottom = listHeight - y + scroll.get();
    for (const [key, place] of places) {
      if (fromBottom >= place.y && fromBottom < place.y + place.height) {
        const message = byId.get(key);
        return message && !message.isService ? key : undefined;
      }
    }
    return undefined;
  };
  const replyTo = (id: string) => {
    const message = byId.get(id);
    if (message) startReply(message);
  };

  const react = (m: Message, emoji: string) => dispatch({ type: 'REACT_TO_MESSAGE', id: m.id, emoji });

  const confirmDelete = (m: Message) =>
    showDialog({
      title: 'Delete message',
      message: 'Are you sure you want to delete this message?',
      action: 'Delete',
      danger: true,
      onConfirm: () => {
        if (context?.messageId === m.id) setContext(undefined);
        dispatch({ type: 'DELETE_MESSAGE', id: m.id });
      },
    });

  const forward = (m: Message, targetId: string) => {
    const options = { forwardedFrom: m.forwardedFrom ?? senderName(data, m.senderId) };
    const media = m.mediaId ? data.media.find((x) => x.id === m.mediaId) : undefined;
    if (m.voice) send(targetId, { kind: 'voice', voice: m.voice }, options);
    else if (media) send(targetId, { kind: 'photo', image: media.image, caption: m.text }, options);
    else send(targetId, { kind: 'text', text: m.text }, options);
    if (targetId === conversationId) scrollToEnd();
    else openConversation(targetId);
  };

  const openMenu = (m: Message, e: GestureResponderEvent) => {
    hapticImpact();
    setMenu({ message: m, x: e.nativeEvent.pageX, y: e.nativeEvent.pageY });
  };

  // One tap opens the menu, two quick taps add a heart (Telegram's gesture).
  const onBubblePress = (m: Message, e: GestureResponderEvent) => {
    const { pageX, pageY } = e.nativeEvent;
    const before = lastTap.current;
    if (before?.id === m.id && Date.now() - before.at < DOUBLE_TAP_MS + 100) {
      lastTap.current = null;
      hapticImpact();
      react(m, DEFAULT_REACTION);
      return;
    }
    lastTap.current = { id: m.id, at: Date.now() };
    menuTimer.current = setTimeout(() => setMenu({ message: m, x: pageX, y: pageY }), DOUBLE_TAP_MS);
  };

  const menuItems = (m: Message): PopupItem[] => {
    const isPinned = conversation?.pinnedMessageId === m.id;
    return [
      { icon: 'arrow-undo-outline', label: 'Reply', onPress: () => startReply(m) },
      ...(m.text ? [{ icon: 'copy-outline' as const, label: 'Copy', onPress: () => void Clipboard.setStringAsync(m.text) }] : []),
      { icon: 'arrow-redo-outline', label: 'Forward', onPress: () => setForwarding(m) },
      {
        icon: isPinned ? 'mci:pin-off-outline' : 'mci:pin-outline',
        label: isPinned ? 'Unpin' : 'Pin',
        onPress: () => dispatch({ type: 'PIN_MESSAGE', conversationId, messageId: isPinned ? undefined : m.id }),
      },
      ...(m.senderId === 'me' && m.text
        ? [{ icon: 'pencil-outline' as const, label: 'Edit', onPress: () => setContext({ mode: 'edit', messageId: m.id, title: 'Edit Message', text: m.text }) }]
        : []),
      { icon: 'trash-outline', label: 'Delete', danger: true, onPress: () => confirmDelete(m) },
    ];
  };

  // --- Rows ----------------------------------------------------------------------
  const renderItem = ({ item }: { item: ListItem }) => {
    if (item.type === 'date') return <DateSeparator label={item.label} />;
    const m = item.message;
    if (m.isService) return <DateSeparator label={m.text} />;

    const isOutgoing = m.senderId === 'me';
    const media = m.mediaId ? data.media.find((x) => x.id === m.mediaId) : undefined;
    const sender = isGroup && !isOutgoing ? findContact(data, m.senderId) : undefined;
    const replied = m.replyToId ? byId.get(m.replyToId) : undefined;

    const bubble = (
      // Old reactions are simply there; only one that is added now pops up.
      <LayoutAnimationConfig skipEntering>
        <MessageBubble
          text={m.text}
          date={m.date}
          isOutgoing={isOutgoing}
          status={isOutgoing ? m.status : undefined}
          senderName={item.firstOfRun && sender ? fullName(sender) : undefined}
          senderColor={sender ? nameColorForId(sender.id) : undefined}
          image={media ? getImage(media.image) : undefined}
          onImagePress={
            media
              ? (e) => measurePressed(e, (origin) => navigation.navigate('MediaViewer', { conversationId, mediaId: media.id, origin }))
              : undefined
          }
          voice={m.voice}
          reply={
            m.replyToId
              ? {
                  name: replied ? senderName(data, replied.senderId) : 'Deleted message',
                  text: replied ? messageSummary(replied) : 'This message is no longer available',
                  color: replied ? nameColorForId(replied.senderId) : undefined,
                }
              : undefined
          }
          onReplyPress={replied ? () => goToMessage(replied.id) : undefined}
          forwardedFrom={m.forwardedFrom}
          isEdited={m.isEdited}
          reactions={m.reactions}
          onReactionPress={(emoji) => react(m, emoji)}
          showTail={item.lastOfRun}
          joinsPrevious={!item.firstOfRun}
          onPress={(e) => onBubblePress(m, e)}
          onLongPress={(e) => openMenu(m, e)}
        />
      </LayoutAnimationConfig>
    );

    return (
      <Animated.View
        entering={m.date > openedAt ? FadeInDown.duration(200) : undefined}
        style={highlighted === m.id ? { backgroundColor: colors.highlight } : null}
      >
        <SwipeRow id={m.id}>
          {sender ? (
            // Group: incoming bubbles get a column for the sender's avatar.
            <View style={styles.groupRow}>
              <View style={styles.avatarColumn}>
                {item.lastOfRun ? (
                  <Pressable onPress={() => navigation.navigate('ContactProfile', { contactId: sender.id })} accessibilityRole="button" accessibilityLabel={`Open ${fullName(sender)}`}>
                    <Avatar image={sender.avatar} id={sender.id} name={fullName(sender)} size={40} />
                  </Pressable>
                ) : null}
              </View>
              <View style={styles.groupBubble}>{bubble}</View>
            </View>
          ) : (
            bubble
          )}
        </SwipeRow>
      </Animated.View>
    );
  };

  const downButton = scrolledUp ? (
    <Animated.View entering={ZoomIn.duration(160)} exiting={ZoomOut.duration(140)} style={styles.downWrap}>
      <Pressable
        onPress={scrollToEnd}
        accessibilityRole="button"
        accessibilityLabel={newBelow ? `Scroll down, ${newBelow} new` : 'Scroll down'}
      >
        <Glass radius={22} tone="chat" style={styles.down}>
          <Ionicons name="chevron-down" size={24} color={colors.composerIcon} />
        </Glass>
      </Pressable>
      {newBelow > 0 ? (
        <View style={[styles.downBadge, { backgroundColor: colors.badge }]} pointerEvents="none">
          <Text style={styles.downBadgeText}>{newBelow}</Text>
        </View>
      ) : null}
    </Animated.View>
  ) : null;

  return (
    <>
      <ChatFrame
        onTouchStart={cancelWaiting}
        header={header}
        aboveDock={downButton}
        pinned={
          pinned ? (
            <PinnedMessageBar
              text={messageSummary(pinned)}
              onPress={() => goToMessage(pinned.id)}
              onUnpin={() => dispatch({ type: 'PIN_MESSAGE', conversationId, messageId: undefined })}
            />
          ) : undefined
        }
        dock={
          <MessageComposer
            onSend={sendText}
            onSendPhotos={(images) => images.forEach((image) => submit({ kind: 'photo', image }))}
            onSendVoice={(voice) => submit({ kind: 'voice', voice })}
            context={context}
            onCancelContext={() => setContext(undefined)}
            initialText={data.drafts[conversationId]}
            onSaveDraft={(text) => dispatch({ type: 'SET_DRAFT', conversationId, text })}
          />
        }
      >
        {(space) => (
          <GradientListContext.Provider value={gradientList}>
            {items.length === 0 ? (
              <View style={styles.emptyWrap} pointerEvents="none">
                <DateSeparator label="No messages here yet. Say hello! 👋" />
              </View>
            ) : null}
            <SwipeToReplyArea rowAt={rowAt} onReply={replyTo}>
              <FlatList
                ref={listRef}
                data={items}
                inverted
                keyExtractor={(item) => item.key}
                renderItem={renderItem}
                CellRendererComponent={GradientCell}
                // The list is upside down, so its "top" is the edge at the composer.
                contentContainerStyle={{ paddingTop: space.bottom + 4, paddingBottom: space.top + 8 }}
                onLayout={(e) => setListHeight(e.nativeEvent.layout.height)}
                scrollEventThrottle={16}
                keyboardShouldPersistTaps="handled"
                keyboardDismissMode="interactive"
                showsVerticalScrollIndicator={false}
                // Rows have different heights: jump close first, then precisely.
                onScrollToIndexFailed={({ index, averageItemLength }) => {
                  listRef.current?.scrollToOffset({ offset: index * averageItemLength, animated: true });
                  jumpTimer.current = setTimeout(() => listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 }), 250);
                }}
              />
            </SwipeToReplyArea>
          </GradientListContext.Provider>
        )}
      </ChatFrame>

      <PopupMenu
        visible={menu !== null}
        anchor={{ x: menu?.x ?? 0, y: menu?.y ?? 0 }}
        items={menu ? menuItems(menu.message) : []}
        onClose={() => setMenu(null)}
        reactions={
          menu
            ? {
                emojis: QUICK_REACTIONS,
                chosen: menu.message.reactions?.find((r) => r.chosen)?.emoji,
                onSelect: (emoji) => react(menu.message, emoji),
              }
            : undefined
        }
      />
      <ForwardSheet
        visible={forwarding !== null}
        onClose={() => setForwarding(null)}
        onSelect={(targetId) => forwarding && forward(forwarding, targetId)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  emptyWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center' },
  groupRow: { flexDirection: 'row', alignItems: 'flex-end' },
  avatarColumn: { width: 50, paddingLeft: 8, paddingBottom: 2 },
  // The avatar column already gives the left margin of the row.
  groupBubble: { flex: 1, marginLeft: -6 },
  downWrap: { alignSelf: 'flex-end', marginRight: 8, marginBottom: 6 },
  down: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  downBadge: { position: 'absolute', top: -8, alignSelf: 'center', minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', elevation: 4 },
  downBadgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '500' },
});
