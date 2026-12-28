/**
 * One row of the Chat List: avatar, name, last message preview, time,
 * read ticks, unread badge, pinned and muted indicators.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { useAppearance } from '../context/AppearanceContext';
import type { Conversation } from '../models/types';
import { useLateTapRow } from '../navigation/LateTap';
import { formatListDate } from '../utils/format';
import type { LastActivity } from '../utils/selectors';
import Avatar from './Avatar';
import Icon from './Icon';
import TypingLabel from './TypingLabel';

interface Props {
  conversation: Conversation;
  title: string;
  avatar?: string;
  last?: LastActivity;
  /** Private chats only: show the green online dot on the avatar. */
  online?: boolean;
  /** Unsent text, shown as "Draft: ...". */
  draft?: string;
  /** Set while the other side is typing; the name is used in groups. */
  typing?: { name?: string };
  selected?: boolean;
  onPress: () => void;
  onLongPress?: () => void;
}

export default function ConversationListItem({ conversation, title, avatar, last, online, draft, typing, selected = false, onPress, onLongPress }: Props) {
  const { colors } = useAppearance();
  const { pinned, muted, unreadCount } = conversation;
  const row = useLateTapRow(onPress);

  let preview = last ? last.text : conversation.clearedAt ? 'History was cleared' : 'No messages yet';
  if (last && !last.text && last.hasPhoto) preview = 'Photo';
  if (last?.hasVoice) preview = '🎤 Voice message';

  return (
    <Pressable
      ref={row}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={300}
      android_ripple={{ color: colors.ripple }}
      style={[styles.row, selected ? { backgroundColor: colors.ripple } : null]}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${title}${unreadCount ? `, ${unreadCount} unread` : ''}`}
    >
      <View style={styles.avatar}>
        <Avatar image={avatar} id={conversation.id} name={title} size={54} online={online} ringColor={colors.background} />
        {selected ? (
          <Animated.View entering={ZoomIn.duration(140)} style={[styles.check, { backgroundColor: colors.badge, borderColor: colors.background }]}>
            <Ionicons name="checkmark" size={14} color="#FFFFFF" />
          </Animated.View>
        ) : null}
      </View>
      <View style={styles.body}>
        <View style={styles.topLine}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {muted ? <Ionicons name="volume-mute" size={15} color={colors.badgeMuted} style={styles.mutedIcon} /> : null}
          <View style={styles.flex} />
          {last?.isOutgoing && last.status ? (
            <Ionicons
              name={last.status === 'read' ? 'checkmark-done' : 'checkmark'}
              size={17}
              color={colors.listChecks}
              style={styles.tick}
            />
          ) : null}
          {last ? (
            // Pinned chats carry their pin next to the time, in a small chip.
            <View style={pinned ? [styles.chip, { backgroundColor: colors.ripple }] : null}>
              <Text style={[styles.time, { color: colors.textSecondary }]}>{formatListDate(last.date)}</Text>
              {pinned ? <Icon name="mci:pin" size={13} color={colors.textSecondary} style={styles.pin} /> : null}
            </View>
          ) : null}
        </View>
        <View style={styles.bottomLine}>
          {typing ? (
            <View style={styles.flex}>
              <TypingLabel name={typing.name} color={colors.primary} style={styles.typing} />
            </View>
          ) : draft ? (
            <Text style={[styles.preview, { color: colors.textSecondary }]} numberOfLines={1}>
              <Text style={{ color: colors.danger }}>Draft: </Text>
              {draft}
            </Text>
          ) : (
            <Text style={[styles.preview, { color: colors.textSecondary }]} numberOfLines={1}>
              {last?.author ? <Text style={{ color: colors.nameMessage }}>{`${last.author}: `}</Text> : null}
              {last?.hasPhoto ? <Text>🖼 </Text> : null}
              {preview}
            </Text>
          )}
          {unreadCount > 0 ? (
            <View style={[styles.badge, { backgroundColor: muted ? colors.badgeMuted : colors.badge }]}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 72, paddingLeft: 11 },
  avatar: { marginRight: 11 },
  body: { flex: 1, paddingRight: 14 },
  topLine: { flexDirection: 'row', alignItems: 'center', minHeight: 22 },
  // 'left' keeps Arabic names and previews next to the avatar.
  name: { textAlign: 'left', fontSize: 16.5, fontWeight: '600', flexShrink: 1 },
  mutedIcon: { marginLeft: 4 },
  flex: { flex: 1 },
  tick: { marginRight: 3 },
  time: { fontSize: 13 },
  chip: { flexDirection: 'row', alignItems: 'center', height: 20, borderRadius: 10, paddingLeft: 8, paddingRight: 5, marginRight: -4 },
  pin: { marginLeft: 3, transform: [{ rotate: '45deg' }] },
  bottomLine: { flexDirection: 'row', alignItems: 'center', minHeight: 23, marginTop: 3 },
  preview: { flex: 1, textAlign: 'left', fontSize: 15.5 },
  typing: { fontSize: 15.5 },
  check: { position: 'absolute', right: -3, bottom: -3, width: 23, height: 23, borderRadius: 12, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  badge: { minWidth: 23, height: 23, borderRadius: 12, paddingHorizontal: 7, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  badgeText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
});
