import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, useWindowDimensions } from 'react-native';

import { getImage } from '../data/images';
import type { MediaItem } from '../models/types';

interface Props {
  items: MediaItem[];
  onSelect: (item: MediaItem) => void;
  ListEmptyComponent?: React.ReactElement;
}

const COLUMNS = 3;
const GAP = 2;

/** Three-column square thumbnail grid (Shared Media > Media tab). */
export default function MediaGrid({ items, onSelect, ListEmptyComponent }: Props) {
  const { width } = useWindowDimensions();
  const size = (width - GAP * (COLUMNS - 1)) / COLUMNS;
  return (
    <FlatList
      data={items}
      keyExtractor={(m) => m.id}
      numColumns={COLUMNS}
      columnWrapperStyle={styles.row}
      contentContainerStyle={items.length === 0 ? styles.emptyContainer : undefined}
      ListEmptyComponent={ListEmptyComponent}
      renderItem={({ item, index }) => (
        <Pressable
          onPress={() => onSelect(item)}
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
  row: {},
  emptyContainer: { flexGrow: 1 },
});
