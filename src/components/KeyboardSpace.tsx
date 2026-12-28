/**
 * Keeps a screen above the on-screen keyboard. Android draws the keyboard over
 * edge-to-edge apps, so the space is added here, in step with its animation.
 * The height is shared by the whole app: a screen that opens while the keyboard
 * is closing follows it too.
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedReaction, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { moved } from '../utils/stillness';

export default function KeyboardSpace({ children, onTouchStart }: { children: React.ReactNode; onTouchStart?: () => void }) {
  const { height } = useReanimatedKeyboardAnimation(); // 0 when closed, negative when open
  // The keyboard also covers the navigation bar, whose space the screens already keep free.
  const { bottom } = useSafeAreaInsets();
  useAnimatedReaction(
    () => height.get(),
    (now, before) => {
      if (before !== null && now !== before) moved();
    },
  );
  const style = useAnimatedStyle(() => ({ paddingBottom: Math.max(-height.get() - bottom, 0) }));
  return (
    <Animated.View style={[styles.flex, style]} onTouchStart={onTouchStart}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ flex: { flex: 1 } });
