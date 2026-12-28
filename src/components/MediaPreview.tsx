import { useNavigation } from '@react-navigation/native';
import type { StackNavigationProp } from '@react-navigation/stack';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { getImage } from '../data/images';
import type { ID } from '../models/types';
import type { RootStackParamList, SharedTab } from '../navigation/types';
import { measurePressed } from '../utils/measure';

const COLUMNS = 3;
const GAP = 2;
const MAX = 9;

/**
 * End of a profile: a capsule with the kinds of shared content and the newest
 * photos. "Media" is already open here; the others open Shared Media.
 */
export default function MediaPreview({ conversationId }: { conversationId: ID }) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const photos = data.media
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => b.date - a.date)
    .slice(0, MAX);
  const files = data.files.filter((f) => f.conversationId === conversationId).length;
  const links = data.links.filter((l) => l.conversationId === conversationId).length;
  if (photos.length + files + links === 0) return null;

  const tabs: { key: SharedTab; label: string }[] = [
    { key: 'media', label: 'Media' },
    ...(files ? [{ key: 'files' as const, label: `Files · ${files}` }] : []),
    ...(links ? [{ key: 'links' as const, label: `Links · ${links}` }] : []),
  ];

  const size = (width - GAP * (COLUMNS - 1)) / COLUMNS;
  return (
    <View>
      <View style={[styles.tabs, { backgroundColor: colors.background }]}>
        {tabs.map((tab, i) => (
          <Pressable
            key={tab.key}
            onPress={() => navigation.navigate('SharedMedia', { conversationId, tab: tab.key })}
            style={[styles.tab, i === 0 ? { backgroundColor: colors.tabPill } : null]}
            accessibilityRole="button"
            accessibilityLabel={`Open shared ${tab.key}`}
          >
            <Text style={[styles.tabText, { color: i === 0 ? colors.tabSelected : colors.textSecondary }]}>{tab.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.grid}>
        {photos.map((photo, i) => (
          <Pressable
            key={photo.id}
            onPress={(e) =>
              measurePressed(e, (origin) => navigation.navigate('MediaViewer', { conversationId, mediaId: photo.id, origin }))
            }
            accessibilityRole="imagebutton"
            accessibilityLabel={photo.caption ? `Photo: ${photo.caption}` : `Photo ${i + 1}`}
          >
            <Image source={getImage(photo.image)} resizeMethod="resize" fadeDuration={0} style={{ width: size, height: size }} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', alignSelf: 'center', height: 38, borderRadius: 19, padding: 3, marginBottom: 12, gap: 2 },
  tab: { borderRadius: 16, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 14.5, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, borderRadius: 16, overflow: 'hidden' },
});
