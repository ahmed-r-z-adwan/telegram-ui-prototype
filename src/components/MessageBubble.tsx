/**
 * MessageBubble — one chat message, styled like Telegram for Android.
 *
 * The same component is reused by Private Chat, Group Chat and the
 * Chat Appearance preview. Props decide what is shown:
 *   - isOutgoing      -> right side, accent-tinted bubble, read ticks
 *   - senderName      -> coloured name line (only used in groups)
 *   - reply           -> quote of the message being answered
 *   - image / voice   -> optional photo above the text, or a voice message
 *   - reactions       -> emoji pills under the text
 *   - status          -> one tick (sent) or two ticks (read)
 * Colours and text size come from the shared appearance settings.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  GestureResponderEvent,
  Image,
  ImageSourcePropType,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import type { MessageStatus, Reaction, VoiceNote } from '../models/types';
import { emojiOnlyCount } from '../utils/emoji';
import { formatTime, hasRtlLine } from '../utils/format';
import { BubbleFill, GradientTail } from './BubbleFill';
import BubbleTail from './BubbleTail';
import ReactionChips from './ReactionChips';
import VoiceNoteView from './VoiceNoteView';

export interface ReplyPreview {
  name: string;
  text: string;
  /** Name colour of the quoted sender. */
  color?: string;
}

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
  onImagePress?: (event: GestureResponderEvent) => void;
  voice?: VoiceNote;
  reply?: ReplyPreview;
  onReplyPress?: () => void;
  forwardedFrom?: string;
  isEdited?: boolean;
  reactions?: Reaction[];
  onReactionPress?: (emoji: string) => void;
  /** Draw the curved tail (last bubble of a run). */
  showTail?: boolean;
  /** The previous bubble has the same sender, so the corner between them is tighter. */
  joinsPrevious?: boolean;
  onPress?: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
}

const EMOJI_SIZES = [0, 76, 60, 48];

export default function MessageBubble({
  text,
  date,
  isOutgoing,
  status,
  senderName,
  senderColor,
  image,
  onImagePress,
  voice,
  reply,
  onReplyPress,
  forwardedFrom,
  isEdited,
  reactions,
  onReactionPress,
  showTail = true,
  joinsPrevious = false,
  onPress,
  onLongPress,
}: MessageBubbleProps) {
  const { colors, settings } = useAppearance();
  const { width } = useWindowDimensions();

  const bubbleColor = isOutgoing ? colors.outBubble : colors.inBubble;
  const textColor = isOutgoing ? colors.outBubbleText : colors.inBubbleText;
  const timeColor = isOutgoing ? colors.outTime : colors.inTime;
  const accent = isOutgoing ? colors.outAccent : colors.primary;
  const gradient = isOutgoing ? colors.outGradient : undefined;
  // Text and icons drawn on top of the accent (light in the night theme and on gradients).
  const onAccent = isOutgoing && (gradient || colors.mode === 'dark') ? colors.outBubble : '#FFFFFF';

  const photoOnly = !!image && !text;
  const bigEmoji = image || reply || forwardedFrom ? 0 : emojiOnlyCount(text);
  const hasReactions = !!reactions && reactions.length > 0;
  // The last line of Arabic text ends on the left, so the time gets a line of its own.
  const timeBelow = hasRtlLine(text);
  const startsRtl = timeBelow && hasRtlLine(text.trimStart().split('\n')[0]);
  // Photos and big emoji put the time on a small dark pill.
  const floatingTime = photoOnly || bigEmoji > 0;
  const photoWidth = Math.min(width * 0.7, 320);

  // Time, "edited" and ticks. Used in three places, so it is built once.
  const meta = (
    <View style={[styles.meta, floatingTime ? styles.metaFloating : null]}>
      {isEdited ? <Text style={[styles.time, { color: floatingTime ? '#FFFFFF' : timeColor }]}>edited </Text> : null}
      <Text style={[styles.time, { color: floatingTime ? '#FFFFFF' : timeColor }]}>{formatTime(date)}</Text>
      {isOutgoing && status ? (
        <Ionicons
          name={status === 'read' ? 'checkmark-done' : 'checkmark'}
          size={16}
          color={floatingTime ? '#FFFFFF' : colors.checks}
          style={styles.tick}
          accessibilityLabel={status === 'read' ? 'Read' : 'Sent'}
        />
      ) : null}
    </View>
  );

  // Telegram shows messages made only of emoji large and without a bubble.
  if (bigEmoji > 0) {
    return (
      <View style={[styles.row, isOutgoing ? styles.rowOut : styles.rowIn]}>
        <Pressable onPress={onPress} onLongPress={onLongPress} delayLongPress={300} style={isOutgoing ? styles.alignEnd : styles.alignStart}>
          <Text style={{ fontSize: EMOJI_SIZES[bigEmoji], lineHeight: EMOJI_SIZES[bigEmoji] * 1.25 }}>{text}</Text>
          {meta}
          {hasReactions ? (
            <View style={styles.reactionsBelow}>
              <ReactionChips reactions={reactions} color={colors.primary} onPress={onReactionPress} />
            </View>
          ) : null}
        </Pressable>
      </View>
    );
  }

  const nearCorner = isOutgoing
    ? { borderTopRightRadius: joinsPrevious ? 6 : 17, borderBottomRightRadius: photoOnly ? 17 : showTail ? 0 : 6 }
    : { borderTopLeftRadius: joinsPrevious ? 6 : 17, borderBottomLeftRadius: photoOnly ? 17 : showTail ? 0 : 6 };

  return (
    <View style={[styles.row, isOutgoing ? styles.rowOut : styles.rowIn]}>
      <View style={styles.wrap}>
        {!showTail || photoOnly ? null : gradient ? (
          <GradientTail gradient={gradient} />
        ) : (
          <BubbleTail color={bubbleColor} side={isOutgoing ? 'right' : 'left'} />
        )}
        <Pressable
          onPress={onPress}
          onLongPress={onLongPress}
          delayLongPress={300}
          disabled={!onPress && !onLongPress}
          style={[styles.bubble, nearCorner, { backgroundColor: bubbleColor }, image ? [styles.bubbleWithImage, { width: photoWidth }] : null]}
        >
          {gradient ? <BubbleFill gradient={gradient} corners={{ borderRadius: 17, ...nearCorner }} /> : null}
          {/* Sender name: only for incoming group messages */}
          {senderName && !isOutgoing ? (
            <Text style={[styles.sender, { color: senderColor ?? colors.primary }, image ? styles.padded : null]} numberOfLines={1}>
              {senderName}
            </Text>
          ) : null}

          {forwardedFrom ? (
            <Text style={[styles.forwarded, { color: accent }, image ? styles.padded : null]} numberOfLines={2}>
              Forwarded from <Text style={styles.medium}>{forwardedFrom}</Text>
            </Text>
          ) : null}

          {/* Quoted message */}
          {reply ? (
            <Pressable
              onPress={onReplyPress}
              onLongPress={onLongPress}
              style={[styles.reply, image ? styles.replyWithImage : null]}
              accessibilityRole="button"
              accessibilityLabel={`Go to message from ${reply.name}`}
            >
              <View style={[StyleSheet.absoluteFill, styles.replyFill, { backgroundColor: isOutgoing ? accent : (reply.color ?? accent) }]} />
              <View style={[styles.replyBar, { backgroundColor: isOutgoing ? accent : (reply.color ?? accent) }]} />
              <Text style={[styles.replyName, { color: isOutgoing ? accent : (reply.color ?? accent) }]} numberOfLines={1}>
                {reply.name}
              </Text>
              <Text style={[styles.replyText, { color: textColor }]} numberOfLines={1}>
                {reply.text}
              </Text>
            </Pressable>
          ) : null}

          {/* Optional photo */}
          {image ? (
            <Pressable onPress={onImagePress} onLongPress={onLongPress} delayLongPress={300} accessibilityRole="imagebutton" accessibilityLabel="Open photo">
              <Image source={image} resizeMethod="resize" fadeDuration={0} style={{ width: photoWidth, height: photoWidth * 0.75 }} resizeMode="cover" />
              {photoOnly && !hasReactions ? <View style={styles.metaOnPhoto}>{meta}</View> : null}
            </Pressable>
          ) : null}

          {voice ? (
            <VoiceNoteView
              voice={voice}
              accent={accent}
              onAccent={onAccent}
              timeColor={timeColor}
            />
          ) : null}

          {/* Text + time/ticks footer */}
          {text ? (
            <View style={image ? styles.padded : null}>
              <Text style={{ color: textColor, fontSize: settings.textSize, lineHeight: settings.textSize * 1.3, textAlign: startsRtl ? 'right' : 'left' }}>
                {text}
                {/* Invisible spacer so the time never covers the last line. The zero-width space
                    lets it wrap alone, so the last word is not pulled down with it. */}
                {hasReactions || timeBelow ? null : (
                  <Text style={styles.spacer}>{'\u200B' + '\u00A0'.repeat((isOutgoing ? 19 : 13) + (isEdited ? 12 : 0))}</Text>
                )}
              </Text>
              {timeBelow && !hasReactions ? <View style={styles.timeLine} /> : null}
            </View>
          ) : null}

          {hasReactions ? (
            <View style={[styles.reactionLine, image ? styles.padded : null]}>
              <ReactionChips reactions={reactions} color={accent} onColor={onAccent} onPress={onReactionPress} />
              <View style={styles.reactionMeta}>{photoOnly ? null : meta}</View>
            </View>
          ) : photoOnly ? null : (
            <View style={[styles.metaCorner, image ? styles.metaCornerPadded : null]}>{meta}</View>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // 14 = 7 dp of air + the 7 dp the tail sticks out, so all bubbles line up.
  row: { paddingHorizontal: 14, marginVertical: 1.5, flexDirection: 'row' },
  rowOut: { justifyContent: 'flex-end' },
  rowIn: { justifyContent: 'flex-start' },
  alignEnd: { alignItems: 'flex-end' },
  alignStart: { alignItems: 'flex-start' },
  wrap: { maxWidth: '86%' },
  bubble: {
    minWidth: 76,
    borderRadius: 17, // Telegram default "message corners" (SharedConfig.bubbleRadius)
    paddingHorizontal: 10,
    paddingVertical: 6,
    boxShadow: '0px 1px 1px rgba(0,0,0,0.10)',
  },
  bubbleWithImage: { paddingHorizontal: 0, paddingVertical: 0, overflow: 'hidden' },
  sender: { fontWeight: '500', fontSize: 14, marginBottom: 2 },
  medium: { fontWeight: '500' },
  forwarded: { fontSize: 14, marginBottom: 3 },
  padded: { paddingHorizontal: 10, paddingTop: 5, paddingBottom: 6 },
  reply: { borderRadius: 5, overflow: 'hidden', paddingLeft: 10, paddingRight: 8, paddingVertical: 4, marginBottom: 5, marginTop: 1, minWidth: 130 },
  replyWithImage: { margin: 6 },
  replyFill: { opacity: 0.12 },
  replyBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  replyName: { textAlign: 'left', fontSize: 14, fontWeight: '500' },
  replyText: { textAlign: 'left', fontSize: 14, marginTop: 1 },
  spacer: { fontSize: 12, color: 'transparent' },
  timeLine: { height: 14 },
  meta: { flexDirection: 'row', alignItems: 'center' },
  metaFloating: { backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 10, paddingHorizontal: 7, paddingVertical: 1 },
  metaOnPhoto: { position: 'absolute', right: 8, bottom: 8 },
  metaCorner: { position: 'absolute', right: 10, bottom: 4 },
  metaCornerPadded: { right: 10, bottom: 5 },
  reactionLine: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 5 },
  reactionMeta: { marginLeft: 'auto', paddingLeft: 10 },
  reactionsBelow: { marginTop: 4 },
  time: { fontSize: 12 },
  tick: { marginLeft: 2 },
});
