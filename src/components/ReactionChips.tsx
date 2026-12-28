import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import type { Reaction } from '../models/types';
import { formatCount } from '../utils/format';

interface Props {
  reactions: Reaction[];
  /** Tint of the chips: solid when chosen, faint otherwise. */
  color: string;
  /** Text colour on a chosen (solid) chip. */
  onColor?: string;
  onPress?: (emoji: string) => void;
}

/** Row of reaction pills inside a message bubble. A new one pops up; the lists skip that for old ones. */
export default function ReactionChips({ reactions, color, onColor = '#FFFFFF', onPress }: Props) {
  return (
    <View style={styles.row}>
      {reactions.map((r) => (
        <Animated.View key={r.emoji} entering={ZoomIn.springify().mass(1).damping(16).stiffness(260)}>
          <Pressable
            onPress={onPress ? () => onPress(r.emoji) : undefined}
            disabled={!onPress}
            style={styles.chip}
            accessibilityRole="button"
            accessibilityState={{ selected: r.chosen }}
            accessibilityLabel={`Reaction ${r.emoji}, ${r.count}`}
          >
            <View style={[StyleSheet.absoluteFill, styles.fill, { backgroundColor: color, opacity: r.chosen ? 1 : 0.14 }]} />
            <Text style={styles.emoji}>{r.emoji}</Text>
            {/* A channel offers its reactions before anyone has used them. */}
            {r.count > 0 ? <Text style={[styles.count, { color: r.chosen ? onColor : color }]}>{formatCount(r.count)}</Text> : null}
          </Pressable>
        </Animated.View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, flexShrink: 1 },
  chip: { flexDirection: 'row', alignItems: 'center', height: 26, borderRadius: 13, paddingHorizontal: 8, overflow: 'hidden' },
  fill: { borderRadius: 13 },
  emoji: { fontSize: 14 },
  count: { fontSize: 13, fontWeight: '500', marginLeft: 4 },
});
