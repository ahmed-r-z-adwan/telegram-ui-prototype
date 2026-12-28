import React, { useEffect } from 'react';
import { StyleSheet, Text, TextStyle, View } from 'react-native';
import Animated, {
  Easing,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { moved } from '../utils/stillness';

/** "typing" with three dots that pulse one after the other. */
export default function TypingLabel({ name, color, style }: { name?: string; color: string; style?: TextStyle }) {
  const phase = useSharedValue(0);
  useEffect(() => {
    phase.set(withRepeat(withTiming(1, { duration: 1000, easing: Easing.linear }), -1));
  }, [phase]);
  // Without this, every step of the dots would blur the whole glass again.
  useAnimatedReaction(
    () => phase.get(),
    () => moved(),
  );

  return (
    <View style={styles.row} accessible accessibilityLabel={`${name ? `${name} is ` : ''}typing`}>
      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <Dot key={i} index={i} phase={phase} color={color} />
        ))}
      </View>
      <Text style={[style, { color }]} numberOfLines={1}>
        {name ? `${name} is typing` : 'typing'}
      </Text>
    </View>
  );
}

function Dot({ index, phase, color }: { index: number; phase: SharedValue<number>; color: string }) {
  const dot = useAnimatedStyle(() => {
    const wave = Math.sin((phase.get() - index * 0.18) * Math.PI * 2);
    return { opacity: 0.45 + Math.max(0, wave) * 0.55, transform: [{ scale: 0.7 + Math.max(0, wave) * 0.45 }] };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: color }, dot]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  dots: { flexDirection: 'row', gap: 2, marginRight: 5, marginTop: 2 },
  dot: { width: 5, height: 5, borderRadius: 2.5 },
});
