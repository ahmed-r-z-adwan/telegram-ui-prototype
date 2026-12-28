/**
 * Wraps a message row: drag it to the left to answer it, as in Telegram for
 * Android. The row follows the finger, a reply arrow appears, and letting go
 * after the threshold calls onReply.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useAppearance } from '../context/AppearanceContext';
import { hapticTick } from '../utils/haptics';

const THRESHOLD = 52;
const MAX_DRAG = 76;

export default function SwipeToReply({ children, onReply }: { children: React.ReactNode; onReply: () => void }) {
  const { colors } = useAppearance();
  const offset = useSharedValue(0);
  const armed = useSharedValue(false);

  const pan = usePanGesture({
    // Only a clearly horizontal drag to the left; vertical drags scroll the list.
    activeOffsetX: [-14, 10000],
    failOffsetY: [-12, 12],
    onUpdate: (e) => {
      'worklet';
      const next = Math.max(-MAX_DRAG, Math.min(0, e.translationX));
      offset.set(next);
      const nowArmed = next <= -THRESHOLD;
      if (nowArmed && !armed.get()) scheduleOnRN(hapticTick);
      armed.set(nowArmed);
    },
    onFinalize: () => {
      'worklet';
      if (armed.get()) scheduleOnRN(onReply);
      armed.set(false);
      offset.set(withSpring(0, { damping: 22, stiffness: 260 }));
    },
  });

  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
  const iconStyle = useAnimatedStyle(() => {
    const progress = interpolate(offset.get(), [-THRESHOLD, -12, 0], [1, 0, 0], 'clamp');
    return { opacity: progress, transform: [{ scale: 0.6 + progress * 0.4 }] };
  });

  return (
    <GestureDetector gesture={pan}>
      <View collapsable={false}>
        <Animated.View style={[styles.icon, { backgroundColor: colors.serviceBubble }, iconStyle]} pointerEvents="none">
          <Ionicons name="arrow-undo" size={18} color="#FFFFFF" />
        </Animated.View>
        <Animated.View style={rowStyle}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  icon: {
    position: 'absolute',
    right: 14,
    top: '50%',
    marginTop: -16,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
