/**
 * One row of the Chat List: avatar, name, last message preview, time,
 * read ticks, unread badge, pinned and muted indicators.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import type { Conversation } from '../models/types';
import { formatListDate } from '../utils/format';
import type { LastActivity } from '../utils/selectors';
import Avatar from './Avatar';

interface Props {
  conversation: Conversation;
  title: string;
  avatar?: string;
  last?: LastActivity;
  /** Private chats only: show the green online dot on the avatar. */
  online?: boolean;
  onPress: () => void;
}

export default function ConversationListItem({ conversation, title, avatar, last, online, onPress }: Props) {
  const { colors } = useAppearance();
  const { pinned, muted, unreadCount, kind } = conversation;

  let preview = last ? last.text : 'No messages yet';
  if (last && !last.text && last.hasPhoto) preview = 'Photo';

  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.ripple }}
      style={styles.row}
      accessibilityRole="button"
      accessibilityLabel={`${title}${unreadCount ? `, ${unreadCount} unread` : ''}`}
    >
      <View style={styles.avatar}>
        <Avatar image={avatar} id={conversation.id} name={title} size={54} online={online} ringColor={colors.background} />
      </View>
      <View style={[styles.body, { borderBottomColor: colors.separator }]}>
        <View style={styles.topLine}>
          {kind === 'group' ? <Ionicons name="people" size={16} color={colors.text} style={styles.kindIcon} /> : null}
          {kind === 'channel' ? <Ionicons name="megaphone" size={15} color={colors.text} style={styles.kindIcon} /> : null}
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {muted ? <Ionicons name="volume-mute" size={15} color={colors.textSecondary} style={styles.mutedIcon} /> : null}
          <View style={styles.flex} />
          {last?.isOutgoing && last.status ? (
            <Ionicons
              name={last.status === 'read' ? 'checkmark-done' : 'checkmark'}
              size={17}
              color={colors.checks}
              style={styles.tick}
            />
          ) : null}
          {last ? <Text style={[styles.time, { color: colors.textSecondary }]}>{formatListDate(last.date)}</Text> : null}
        </View>
        <View style={styles.bottomLine}>
          <Text style={[styles.preview, { color: colors.textSecondary }]} numberOfLines={1}>
            {last?.author ? <Text style={{ color: colors.mode === 'dark' ? colors.text : colors.primary }}>{`${last.author}: `}</Text> : null}
            {last?.hasPhoto ? <Text>🖼 </Text> : null}
            {preview}
          </Text>
          {unreadCount > 0 ? (
            <View style={[styles.badge, { backgroundColor: muted ? colors.badgeMuted : colors.badge }]}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          ) : pinned ? (
            <Ionicons name="pin" size={18} color={colors.textSecondary} style={styles.pin} accessibilityLabel="Pinned" />
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 72, paddingLeft: 10 },
  avatar: { marginRight: 12 },
  body: { flex: 1, height: 72, justifyContent: 'center', paddingRight: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  topLine: { flexDirection: 'row', alignItems: 'center' },
  kindIcon: { marginRight: 4 },
  name: { fontSize: 16, fontWeight: '600', flexShrink: 1 },
  mutedIcon: { marginLeft: 4 },
  flex: { flex: 1 },
  tick: { marginRight: 3 },
  time: { fontSize: 13 },
  bottomLine: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  preview: { flex: 1, fontSize: 15 },
  badge: { minWidth: 22, height: 22, borderRadius: 11, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  badgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  pin: { marginLeft: 8, transform: [{ rotate: '45deg' }] },
});
