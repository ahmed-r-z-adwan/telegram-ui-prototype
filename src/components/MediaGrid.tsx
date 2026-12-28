import React from 'react';
import { FlatList, GestureResponderEvent, Image, Pressable, StyleSheet, useWindowDimensions, ViewStyle } from 'react-native';

import { getImage } from '../data/images';
import type { MediaItem } from '../models/types';

interface Props {
  items: MediaItem[];
  onSelect: (item: MediaItem, event: GestureResponderEvent) => void;
  ListEmptyComponent?: React.ReactElement;
  /** Space for the floating header above the grid. */
  contentStyle?: ViewStyle;
}

const COLUMNS = 3;
const GAP = 2;

/** Three-column square thumbnail grid (Shared Media > Media tab). */
export default function MediaGrid({ items, onSelect, ListEmptyComponent, contentStyle }: Props) {
  const { width } = useWindowDimensions();
  const size = (width - GAP * (COLUMNS - 1)) / COLUMNS;
  return (
    <FlatList
      data={items}
      keyExtractor={(m) => m.id}
      numColumns={COLUMNS}
      contentContainerStyle={[contentStyle, items.length === 0 ? styles.emptyContainer : null]}
      ListEmptyComponent={ListEmptyComponent}
      renderItem={({ item, index }) => (
        <Pressable
          onPress={(e) => onSelect(item, e)}
          style={{ marginRight: index % COLUMNS === COLUMNS - 1 ? 0 : GAP, marginBottom: GAP }}
          accessibilityRole="imagebutton"
          accessibilityLabel={item.caption ? `Photo: ${item.caption}` : `Photo ${index + 1}`}
        >
          <Image source={getImage(item.image)} style={{ width: size, height: size }} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  emptyContainer: { flexGrow: 1 },
});
