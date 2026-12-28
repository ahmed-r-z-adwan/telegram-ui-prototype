// Screen 11 — Media Viewer (grows out of the tapped photo, swipe, zoom, drag to close)
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import ScalePressable from '../components/ScalePressable';
import ZoomableImage from '../components/ZoomableImage';
import { useAppData } from '../context/AppDataContext';
import { getImage } from '../data/images';
import type { ScreenProps } from '../navigation/types';
import { formatFullDate } from '../utils/format';
import { senderName } from '../utils/selectors';

const THUMB = 44;

export default function MediaViewerScreen({ navigation, route }: ScreenProps<'MediaViewer'>) {
  const { conversationId, mediaId, origin } = route.params;
  const { data } = useAppData();
  const { width, height } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);
  const closing = useRef(false);

  // Oldest -> newest, like Telegram's viewer.
  const items = useMemo(
    () => data.media.filter((m) => m.conversationId === conversationId).sort((a, b) => a.date - b.date),
    [data.media, conversationId],
  );
  const initialIndex = Math.max(0, items.findIndex((m) => m.id === mediaId));
  const [index, setIndex] = useState(initialIndex);
  const [zoomed, setZoomed] = useState(false);
  const [barsVisible, setBarsVisible] = useState(true);
  const current = items[index];

  /** 0 = still the thumbnail, 1 = full screen. */
  const open = useSharedValue(0);
  const dragY = useSharedValue(0);
  const bars = useSharedValue(1);

  useEffect(() => {
    open.set(withTiming(1, { duration: 260, easing: Easing.out(Easing.cubic) }));
  }, [open]);
  useEffect(() => {
    bars.set(withTiming(barsVisible && !zoomed ? 1 : 0, { duration: 160 }));
  }, [barsVisible, zoomed, bars]);

  // Shrinks back into the thumbnail; any other photo just fades away.
  const [returns, setReturns] = useState(true);
  const leave = useCallback(() => navigation.goBack(), [navigation]);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setReturns(index === initialIndex);
    open.set(
      withTiming(0, { duration: 220, easing: Easing.out(Easing.quad) }, () => {
        'worklet';
        scheduleOnRN(leave);
      }),
    );
  }, [index, initialIndex, leave, open]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
  }, [close]);

  const goTo = (next: number) => {
    listRef.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };
  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));

  const backdrop = useAnimatedStyle(() => ({
    opacity: open.get() * interpolate(Math.abs(dragY.get()), [0, 320], [1, 0.35], 'clamp'),
  }));
  const flight = useAnimatedStyle(() => {
    const p = open.get();
    if (!origin || !returns) return { opacity: p, transform: [{ translateY: dragY.get() }, { translateX: 0 }, { scale: 0.92 + p * 0.08 }] };
    const away = 1 - p;
    return {
      opacity: 1,
      transform: [
        { translateY: dragY.get() * p + away * (origin.y + origin.height / 2 - height / 2) },
        { translateX: away * (origin.x + origin.width / 2 - width / 2) },
        { scale: p + away * (origin.width / width) },
      ],
    };
  });
  const chrome = useAnimatedStyle(() => ({
    opacity: bars.get() * open.get() * interpolate(Math.abs(dragY.get()), [0, 90], [1, 0], 'clamp'),
  }));

  if (!current) {
    return (
      <View style={[styles.flex, styles.missing]}>
        <Text style={styles.caption}>Photo not found</Text>
      </View>
    );
  }

  const showBars = barsVisible && !zoomed;
  return (
    <View style={styles.flex}>
      <StatusBar style="light" />
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]} />
      <Animated.View style={[styles.flex, flight]}>
        <FlatList
          ref={listRef}
          data={items}
          horizontal
          pagingEnabled
          scrollEnabled={!zoomed}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={initialIndex}
          getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
          keyExtractor={(m) => m.id}
          onMomentumScrollEnd={onScrollEnd}
          renderItem={({ item }) => (
            <ZoomableImage
              source={getImage(item.image)}
              label={item.caption ?? 'Photo'}
              dragY={dragY}
              onZoomChange={setZoomed}
              onTap={() => setBarsVisible((v) => !v)}
              onClose={close}
            />
          )}
        />
      </Animated.View>

      {/* Top bar: back, sender, date, counter */}
      <Animated.View style={[styles.top, { top: insets.top }, chrome]} pointerEvents={showBars ? 'auto' : 'none'}>
        <ScalePressable onPress={close} style={[styles.pill, styles.round]} accessibilityLabel="Back to gallery" hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </ScalePressable>
        <View style={[styles.pill, styles.names]}>
          <Text style={styles.sender} numberOfLines={1}>
            {senderName(data, current.senderId)}
          </Text>
          <Text style={styles.date}>{formatFullDate(current.date)}</Text>
        </View>
        <View style={[styles.pill, styles.count]}>
          <Text style={styles.counter}>{`${index + 1} of ${items.length}`}</Text>
        </View>
      </Animated.View>

      {/* Bottom: caption + thumbnails of the same conversation */}
      <Animated.View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }, chrome]} pointerEvents={showBars ? 'auto' : 'none'}>
        {current.caption ? <Text style={styles.caption}>{current.caption}</Text> : null}
        {items.length > 1 ? (
          <View style={styles.thumbs}>
            {items.map((m, i) => (
              <Pressable
                key={m.id}
                onPress={() => goTo(i)}
                accessibilityRole="button"
                accessibilityState={{ selected: i === index }}
                accessibilityLabel={`Photo ${i + 1} of ${items.length}`}
              >
                <Image source={getImage(m.image)} resizeMethod="resize" fadeDuration={0} style={[styles.thumb, i === index ? styles.thumbActive : null]} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: { backgroundColor: '#000000' },
  missing: { backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' },
  top: { position: 'absolute', left: 0, right: 0, height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, gap: 6 },
  // Dark glass: it lies on a photo, so it is the same in both themes.
  pill: { height: 46, borderRadius: 23, justifyContent: 'center', backgroundColor: 'rgba(38,38,40,0.72)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.16)' },
  round: { width: 46, alignItems: 'center' },
  names: { flex: 1, paddingHorizontal: 17 },
  count: { paddingHorizontal: 15 },
  sender: { color: '#FFFFFF', fontSize: 16.5, fontWeight: '600' },
  date: { color: '#C8C8C8', fontSize: 13 },
  counter: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 16, paddingTop: 12, gap: 12 },
  caption: { color: '#FFFFFF', fontSize: 16, lineHeight: 22 },
  thumbs: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6 },
  thumb: { width: THUMB, height: THUMB, borderRadius: 6, opacity: 0.5 },
  thumbActive: { opacity: 1, borderWidth: 2, borderColor: '#FFFFFF' },
});
