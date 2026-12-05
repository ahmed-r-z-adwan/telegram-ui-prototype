/**
 * A broadcast post in a channel feed: channel name, optional photo, text,
 * views + time footer, and tappable reaction chips.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import type { ChannelPost as ChannelPostModel } from '../models/types';
import { formatCount, formatTime } from '../utils/format';

interface Props {
  post: ChannelPostModel;
  channelTitle: string;
  image?: ImageSourcePropType;
  onImagePress?: () => void;
  onReact: (emoji: string) => void;
}

export default function ChannelPost({ post, channelTitle, image, onImagePress, onReact }: Props) {
  const { colors, settings } = useAppearance();
  return (
    <View style={styles.wrap}>
      <View style={[styles.bubble, { backgroundColor: colors.inBubble }]}>
        <Text style={[styles.channel, { color: colors.primary }, image ? styles.pad : null]}>{channelTitle}</Text>
        {image ? (
          <Pressable onPress={onImagePress} style={styles.imageWrap} accessibilityRole="imagebutton" accessibilityLabel="Open photo">
            <Image source={image} style={styles.image} resizeMode="cover" />
          </Pressable>
        ) : null}
        <View style={styles.pad}>
          {post.text ? (
            <Text style={{ color: colors.inBubbleText, fontSize: settings.textSize, lineHeight: settings.textSize * 1.3 }}>{post.text}</Text>
          ) : null}
          <View style={styles.footer}>
            <Ionicons name="eye-outline" size={14} color={colors.inTime} />
            <Text style={[styles.meta, { color: colors.inTime }]}>{formatCount(post.views)}</Text>
            <Text style={[styles.meta, { color: colors.inTime }]}>{formatTime(post.date)}</Text>
          </View>
        </View>
      </View>
      <View style={styles.reactions}>
        {post.reactions.map((r) => (
          <Pressable
            key={r.emoji}
            onPress={() => onReact(r.emoji)}
            style={[
              styles.chip,
              { backgroundColor: r.chosen ? colors.primary : colors.serviceBubble },
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected: r.chosen }}
            accessibilityLabel={`React ${r.emoji}, ${r.count}`}
          >
            <Text style={styles.emoji}>{r.emoji}</Text>
            {r.count > 0 ? <Text style={styles.count}>{formatCount(r.count)}</Text> : null}
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 8, marginVertical: 5 },
  bubble: {
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    overflow: 'hidden',
    maxWidth: 360,
    alignSelf: 'flex-start',
    width: '92%',
    elevation: 1,
  },
  channel: { fontWeight: '500', fontSize: 14, paddingTop: 7, paddingHorizontal: 10, paddingBottom: 4 },
  pad: { paddingHorizontal: 10, paddingBottom: 6 },
  imageWrap: { width: '100%' },
  image: { width: '100%', height: undefined, aspectRatio: 4 / 3 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', marginTop: 4, gap: 4 },
  meta: { fontSize: 12, marginLeft: 2 },
  reactions: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 4, gap: 6 },
  chip: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 9, height: 28 },
  emoji: { fontSize: 15 },
  count: { color: '#FFFFFF', fontSize: 13, fontWeight: '500', marginLeft: 4 },
});
