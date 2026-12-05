/**
 * MessageBubble — one chat message, styled like Telegram for Android.
 *
 * The same component is reused by Private Chat, Group Chat and the
 * Chat Appearance preview. Props decide what is shown:
 *   - isOutgoing      -> right side, accent-tinted bubble, read ticks
 *   - senderName      -> coloured name line (only used in groups)
 *   - image           -> optional photo above the text
 *   - status          -> one tick (sent) or two ticks (read)
 * Colours and text size come from the shared appearance settings.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import type { MessageStatus } from '../models/types';
import { formatTime } from '../utils/format';

export interface MessageBubbleProps {
  text: string;
  /** Timestamp in milliseconds. */
  date: number;
  isOutgoing: boolean;
  /** Only meaningful for outgoing messages. */
  status?: MessageStatus;
  /** Shown above the text in group chats. */
  senderName?: string;
  senderColor?: string;
  image?: ImageSourcePropType;
  onImagePress?: () => void;
  /** Draw the small "tail" corner (last bubble of a run). */
  showTail?: boolean;
}

export default function MessageBubble({
  text,
  date,
  isOutgoing,
  status,
  senderName,
  senderColor,
  image,
  onImagePress,
  showTail = true,
}: MessageBubbleProps) {
  const { colors, settings } = useAppearance();

  const bubbleColor = isOutgoing ? colors.outBubble : colors.inBubble;
  const textColor = isOutgoing ? colors.outBubbleText : colors.inBubbleText;
  const timeColor = isOutgoing ? colors.outTime : colors.inTime;

  return (
    <View style={[styles.row, isOutgoing ? styles.rowOut : styles.rowIn]}>
      <View
        style={[
          styles.bubble,
          { backgroundColor: bubbleColor },
          image ? styles.bubbleWithImage : null,
          image && !text ? styles.noBottomPadding : null,
          // The tail corner is the bottom corner nearest to the sender.
          showTail && (isOutgoing ? styles.tailOut : styles.tailIn),
        ]}
      >
        {/* Sender name: only for incoming group messages */}
        {senderName && !isOutgoing ? (
          <Text style={[styles.sender, { color: senderColor ?? colors.primary }, image ? styles.padded : null]}>
            {senderName}
          </Text>
        ) : null}

        {/* Optional photo */}
        {image ? (
          <Pressable onPress={onImagePress} accessibilityRole="imagebutton" accessibilityLabel="Open photo">
            <Image source={image} style={styles.image} resizeMode="cover" />
          </Pressable>
        ) : null}

        {/* Text + time/ticks footer */}
        <View style={[styles.content, image && text ? styles.padded : null]}>
          {text ? (
            <Text style={[styles.text, { color: textColor, fontSize: settings.textSize, lineHeight: settings.textSize * 1.3 }]}>
              {text}
              {/* invisible spacer so the time never overlaps the last line */}
              <Text style={styles.spacer}>{' '.repeat(isOutgoing ? 19 : 13)}</Text>
            </Text>
          ) : null}
          <View style={[styles.meta, image ? (text ? styles.metaPadded : styles.metaOnImage) : null]}>
            <Text style={[styles.time, { color: !text && image ? '#FFFFFF' : timeColor }]}>{formatTime(date)}</Text>
            {isOutgoing && status ? (
              <Ionicons
                name={status === 'read' ? 'checkmark-done' : 'checkmark'}
                size={16}
                color={!text && image ? '#FFFFFF' : colors.checks}
                style={styles.tick}
                accessibilityLabel={status === 'read' ? 'Read' : 'Sent'}
              />
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 8, marginVertical: 2, flexDirection: 'row' },
  rowOut: { justifyContent: 'flex-end' },
  rowIn: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '82%',
    minWidth: 76,
    borderRadius: 17, // Telegram default "message corners" (SharedConfig.bubbleRadius)
    paddingHorizontal: 10,
    paddingTop: 6,
    paddingBottom: 6,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 1,
    shadowOffset: { width: 0, height: 1 },
  },
  bubbleWithImage: { paddingHorizontal: 0, paddingTop: 0, overflow: 'hidden', width: 260 },
  noBottomPadding: { paddingBottom: 0 },
  tailOut: { borderBottomRightRadius: 4 },
  tailIn: { borderBottomLeftRadius: 4 },
  sender: { fontWeight: '500', fontSize: 14, marginBottom: 2 },
  padded: { paddingHorizontal: 10, paddingTop: 4, paddingBottom: 6 },
  metaPadded: { right: 10, bottom: 4 },
  image: { width: 260, height: 195 },
  content: {},
  text: {},
  spacer: { fontSize: 12, color: 'transparent' },
  meta: {
    position: 'absolute',
    right: 0,
    bottom: -2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  metaOnImage: {
    right: 8,
    bottom: 8,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  time: { fontSize: 12 },
  tick: { marginLeft: 2 },
});
