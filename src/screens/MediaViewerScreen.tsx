// Screen 11 — Media Viewer (swipe between photos of the same conversation)
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useRef, useState } from 'react';
import { FlatList, Image, NativeScrollEvent, NativeSyntheticEvent, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppData } from '../context/AppDataContext';
import { getImage } from '../data/images';
import type { ScreenProps } from '../navigation/types';
import { formatFullDate } from '../utils/format';
import { senderName } from '../utils/selectors';

export default function MediaViewerScreen({ navigation, route }: ScreenProps<'MediaViewer'>) {
  const { conversationId, mediaId } = route.params;
  const { data } = useAppData();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);

  // Oldest -> newest, like Telegram's viewer.
  const items = useMemo(
    () => data.media.filter((m) => m.conversationId === conversationId).sort((a, b) => a.date - b.date),
    [data.media, conversationId],
  );
  const initialIndex = Math.max(0, items.findIndex((m) => m.id === mediaId));
  const [index, setIndex] = useState(initialIndex);
  const current = items[index];

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(e.nativeEvent.contentOffset.x / width));
  };

  const goTo = (next: number) => {
    if (next < 0 || next >= items.length) return;
    listRef.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };

  if (!current) {
    return (
      <View style={styles.container}>
        <Text style={styles.caption}>Photo not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <FlatList
        ref={listRef}
        data={items}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        initialScrollIndex={initialIndex}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        keyExtractor={(m) => m.id}
        onMomentumScrollEnd={onScrollEnd}
        renderItem={({ item }) => (
          <View style={{ width, flex: 1, justifyContent: 'center' }}>
            <Image source={getImage(item.image)} style={{ width, height: '100%' }} resizeMode="contain" accessibilityLabel={item.caption ?? 'Photo'} />
          </View>
        )}
      />

      {/* Top bar: back, sender, date, counter */}
      <View style={[styles.top, { paddingTop: insets.top }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.iconButton} accessibilityRole="button" accessibilityLabel="Back to gallery" hitSlop={8}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </Pressable>
        <View style={styles.flex}>
          <Text style={styles.sender} numberOfLines={1}>{senderName(data, current.senderId)}</Text>
          <Text style={styles.date}>{formatFullDate(current.date)}</Text>
        </View>
        <Text style={styles.counter}>{`${index + 1} of ${items.length}`}</Text>
      </View>

      {/* Bottom: caption + previous/next controls */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + 12 }]}>
        {current.caption ? <Text style={styles.caption}>{current.caption}</Text> : null}
        <View style={styles.controls}>
          <Pressable onPress={() => goTo(index - 1)} disabled={index === 0} style={styles.iconButton} accessibilityRole="button" accessibilityLabel="Previous photo">
            <Ionicons name="chevron-back" size={28} color={index === 0 ? '#666' : '#FFFFFF'} />
          </Pressable>
          <Pressable
            onPress={() => goTo(index + 1)}
            disabled={index === items.length - 1}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Next photo"
          >
            <Ionicons name="chevron-forward" size={28} color={index === items.length - 1 ? '#666' : '#FFFFFF'} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000', justifyContent: 'center' },
  flex: { flex: 1 },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.45)', paddingRight: 16 },
  iconButton: { width: 48, height: 52, alignItems: 'center', justifyContent: 'center' },
  sender: { color: '#FFFFFF', fontSize: 17, fontWeight: '500' },
  date: { color: '#C8C8C8', fontSize: 13, marginTop: 1 },
  counter: { color: '#FFFFFF', fontSize: 14 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 16, paddingTop: 10 },
  caption: { color: '#FFFFFF', fontSize: 16, lineHeight: 22 },
  controls: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
});
