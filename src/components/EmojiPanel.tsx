/** Emoji keyboard that replaces the system keyboard under the composer. */
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useAppearance } from '../context/AppearanceContext';
import { Glass } from './Glass';
import { EMOJI_CATEGORIES } from '../utils/emoji';

interface Props {
  onSelect: (emoji: string) => void;
  onBackspace: () => void;
  /** Space for the navigation bar. */
  bottomInset: number;
}

const CELL = 48;
export const EMOJI_PANEL_HEIGHT = 280;

export default function EmojiPanel({ onSelect, onBackspace, bottomInset }: Props) {
  const { colors } = useAppearance();
  const { width } = useWindowDimensions();
  const [category, setCategory] = useState(0);
  const columns = Math.max(6, Math.floor((width - 30) / CELL));

  return (
    <Animated.View
      entering={FadeInDown.duration(180)}
      style={{ height: EMOJI_PANEL_HEIGHT + bottomInset, paddingBottom: bottomInset + 7, paddingTop: 7 }}
    >
      <Glass radius={22} tone="chat" style={styles.panel}>
      <View style={[styles.tabs, { borderColor: colors.separator }]}>
        {EMOJI_CATEGORIES.map((c, i) => (
          <Pressable
            key={c.key}
            onPress={() => setCategory(i)}
            style={[styles.tab, i === category ? { backgroundColor: colors.ripple } : null]}
            accessibilityRole="tab"
            accessibilityState={{ selected: i === category }}
            accessibilityLabel={c.label}
          >
            <Text style={[styles.tabText, i === category ? null : styles.tabInactive]}>{c.key}</Text>
          </Pressable>
        ))}
        <Pressable onPress={onBackspace} style={styles.tab} accessibilityRole="button" accessibilityLabel="Backspace">
          <Ionicons name="backspace-outline" size={24} color={colors.textSecondary} />
        </Pressable>
      </View>
      <FlatList
        key={`${category}-${columns}`}
        data={EMOJI_CATEGORIES[category].emojis}
        keyExtractor={(e) => e}
        numColumns={columns}
        initialNumToRender={60}
        keyboardShouldPersistTaps="always"
        contentContainerStyle={styles.grid}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => onSelect(item)}
            style={({ pressed }) => [{ width: (width - 30) / columns }, styles.cell, pressed ? styles.cellPressed : null]}
            accessibilityRole="button"
            accessibilityLabel={`Emoji ${item}`}
          >
            <Text style={styles.emoji}>{item}</Text>
          </Pressable>
        )}
      />
      </Glass>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  panel: { flex: 1 },
  tabs: { flexDirection: 'row', height: 46, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth },
  tab: { width: 40, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 20 },
  tabInactive: { opacity: 0.5 },
  grid: { paddingHorizontal: 8, paddingVertical: 4 },
  cell: { height: CELL, alignItems: 'center', justifyContent: 'center' },
  cellPressed: { transform: [{ scale: 0.8 }] },
  emoji: { fontSize: 28 },
});
