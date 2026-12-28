/**
 * A broadcast post in a channel feed: channel name, optional photo, text,
 * views + time footer, and tappable reaction chips.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { GestureResponderEvent, Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import type { ChannelPost as ChannelPostModel } from '../models/types';
import { formatCount, formatTime } from '../utils/format';
import BubbleTail from './BubbleTail';
import ReactionChips from './ReactionChips';
import ScalePressable from './ScalePressable';

interface Props {
  post: ChannelPostModel;
  channelTitle: string;
  image?: ImageSourcePropType;
  onImagePress?: (event: GestureResponderEvent) => void;
  onReact: (emoji: string) => void;
  onShare: () => void;
}

export default function ChannelPost({ post, channelTitle, image, onImagePress, onReact, onShare }: Props) {
  const { colors, settings } = useAppearance();
  return (
    <View style={styles.wrap}>
      <BubbleTail color={colors.inBubble} side="left" />
      <View style={[styles.bubble, { backgroundColor: colors.inBubble }]}>
        <Text style={[styles.channel, { color: colors.primary }]}>{channelTitle}</Text>
        {image ? (
          <Pressable onPress={onImagePress} style={styles.imageWrap} accessibilityRole="imagebutton" accessibilityLabel="Open photo">
            <Image source={image} resizeMethod="resize" fadeDuration={0} style={styles.image} resizeMode="cover" />
          </Pressable>
        ) : null}
        <View style={styles.pad}>
          {post.text ? (
            <Text style={{ color: colors.inBubbleText, fontSize: settings.textSize, lineHeight: settings.textSize * 1.3 }}>{post.text}</Text>
          ) : null}
          <View style={styles.footer}>
            <ReactionChips reactions={post.reactions} color={colors.primary} onPress={onReact} />
            <View style={styles.metaRow}>
              <Ionicons name="eye-outline" size={15} color={colors.inTime} />
              <Text style={[styles.meta, { color: colors.inTime }]}>{formatCount(post.views)}</Text>
              <Text style={[styles.meta, styles.time, { color: colors.inTime }]}>{formatTime(post.date)}</Text>
            </View>
          </View>
        </View>
      </View>
      <ScalePressable onPress={onShare} depth={0.14} style={[styles.share, { backgroundColor: colors.serviceBubble }]} accessibilityLabel="Share post">
        <Ionicons name="arrow-redo" size={17} color="#FFFFFF" />
      </ScalePressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginLeft: 14, marginRight: 48, marginVertical: 4, maxWidth: 380 },
  share: { position: 'absolute', right: -42, bottom: 4, width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  bubble: { borderRadius: 17, borderBottomLeftRadius: 0, overflow: 'hidden', boxShadow: '0px 1px 1px rgba(0,0,0,0.10)' },
  channel: { fontWeight: '500', fontSize: 14, paddingTop: 7, paddingHorizontal: 10, paddingBottom: 4 },
  pad: { paddingHorizontal: 10, paddingBottom: 7 },
  imageWrap: { width: '100%', marginBottom: 6 },
  image: { width: '100%', height: undefined, aspectRatio: 4 / 3 },
  footer: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 7 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginLeft: 'auto', paddingLeft: 8 },
  meta: { fontSize: 12, marginLeft: 3 },
  time: { marginLeft: 6 },
});
