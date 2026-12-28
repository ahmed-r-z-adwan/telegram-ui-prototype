import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Image, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { useAppData } from '../context/AppDataContext';
import { getImage } from '../data/images';
import type { ID } from '../models/types';
import type { RootStackParamList } from '../navigation/types';
import { measurePressed } from '../utils/measure';
import { SettingsSection } from './SettingsRow';

const COLUMNS = 3;
const GAP = 2;
const MAX = 9;

/** Newest shared photos at the end of a profile, as Telegram shows them. */
export default function MediaPreview({ conversationId }: { conversationId: ID }) {
  const { data } = useAppData();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const photos = data.media
    .filter((m) => m.conversationId === conversationId)
    .sort((a, b) => b.date - a.date)
    .slice(0, MAX);
  if (photos.length === 0) return null;

  const size = (width - GAP * (COLUMNS - 1)) / COLUMNS;
  return (
    <SettingsSection title="Recent Photos">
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
            <Image source={getImage(photo.image)} style={{ width: size, height: size }} />
          </Pressable>
        ))}
      </View>
    </SettingsSection>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, marginTop: 8, marginBottom: -4 },
});
