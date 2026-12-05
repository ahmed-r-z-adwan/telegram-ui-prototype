/**
 * Message list + composer shared by Private Chat and Group Chat.
 * Builds a list of date separators and MessageBubbles from shared state,
 * and keeps the composer above the keyboard.
 */
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';

import { makeId, timestamp, useAppData } from '../context/AppDataContext';
import { getImage } from '../data/images';
import type { Message } from '../models/types';
import type { RootStackParamList } from '../navigation/types';
import { nameColorForId } from '../theme/colors';
import { formatDayLabel, isSameDay } from '../utils/format';
import { findContact, fullName, messagesFor } from '../utils/selectors';
import Avatar from './Avatar';
import ChatWallpaper from './ChatWallpaper';
import DateSeparator from './DateSeparator';
import MessageBubble from './MessageBubble';
import MessageComposer from './MessageComposer';

type ListItem =
  | { type: 'date'; key: string; label: string }
  | { type: 'message'; key: string; message: Message; showTail: boolean; showSender: boolean; showAvatar: boolean };

interface Props {
  conversationId: string;
  isGroup: boolean;
  /** Extra space under the header for the KeyboardAvoidingView offset. */
}

export default function ChatView({ conversationId, isGroup }: Props) {
  const { data, dispatch } = useAppData();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const messages = useMemo(() => messagesFor(data, conversationId), [data, conversationId]);

  // Opening the chat marks it as read.
  useEffect(() => {
    dispatch({ type: 'MARK_CONVERSATION_READ', conversationId });
  }, [conversationId, dispatch]);

  // Build chronological items with date separators, then reverse for the
  // inverted FlatList (newest message at the bottom, next to the composer).
  const items = useMemo<ListItem[]>(() => {
    const list: ListItem[] = [];
    messages.forEach((m, i) => {
      const prev = messages[i - 1];
      const next = messages[i + 1];
      if (!prev || !isSameDay(prev.date, m.date)) {
        list.push({ type: 'date', key: `d-${m.id}`, label: formatDayLabel(m.date) });
      }
      const lastOfRun = !next || next.senderId !== m.senderId || !isSameDay(next.date, m.date) || !!next.isService;
      const firstOfRun = !prev || prev.senderId !== m.senderId || !isSameDay(prev.date, m.date) || !!prev.isService;
      list.push({
        type: 'message',
        key: m.id,
        message: m,
        showTail: lastOfRun,
        showSender: isGroup && firstOfRun,
        showAvatar: isGroup && lastOfRun,
      });
    });
    return list.reverse();
  }, [messages, isGroup]);

  const send = (text: string) => {
    const id = makeId('m');
    dispatch({ type: 'SEND_MESSAGE', conversationId, id, text, date: timestamp() });
    // Simulate the recipient reading the message shortly afterwards.
    setTimeout(() => dispatch({ type: 'MARK_MESSAGE_READ', id }), 1500);
  };

  const renderItem = ({ item }: { item: ListItem }) => {
    if (item.type === 'date') return <DateSeparator label={item.label} />;
    const m = item.message;
    if (m.isService) return <DateSeparator label={m.text} />;

    const isOutgoing = m.senderId === 'me';
    const media = m.mediaId ? data.media.find((x) => x.id === m.mediaId) : undefined;
    const sender = isGroup && !isOutgoing ? findContact(data, m.senderId) : undefined;

    const bubble = (
      <MessageBubble
        text={m.text}
        date={m.date}
        isOutgoing={isOutgoing}
        status={isOutgoing ? m.status : undefined}
        senderName={item.showSender && sender ? fullName(sender) : undefined}
        senderColor={sender ? nameColorForId(sender.id) : undefined}
        image={media ? getImage(media.image) : undefined}
        onImagePress={media ? () => navigation.navigate('MediaViewer', { conversationId, mediaId: media.id }) : undefined}
        showTail={item.showTail}
      />
    );

    if (!isGroup || isOutgoing) return bubble;
    // Group: incoming bubbles get a column for the sender avatar.
    return (
      <View style={styles.groupRow}>
        <View style={styles.avatarColumn}>
          {item.showAvatar && sender ? <Avatar image={sender.avatar} id={sender.id} name={fullName(sender)} size={36} /> : null}
        </View>
        <View style={styles.flex}>{bubble}</View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ChatWallpaper>
        {items.length === 0 ? (
          <View style={styles.emptyWrap} pointerEvents="none">
            <DateSeparator label="No messages here yet. Say hello! 👋" />
          </View>
        ) : null}
        <FlatList
          data={items}
          inverted
          keyExtractor={(item) => item.key}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="interactive"
        />
      </ChatWallpaper>
      <MessageComposer onSend={send} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  listContent: { paddingVertical: 8 },
  emptyWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center' },
  groupRow: { flexDirection: 'row', alignItems: 'flex-end' },
  avatarColumn: { width: 44, paddingLeft: 8, paddingBottom: 2 },
});
