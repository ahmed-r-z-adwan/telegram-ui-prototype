/**
 * Microphone button: hold to record, slide left to cancel, release to send.
 * No audio is captured and no permission is needed; the prototype only
 * measures how long the button was held.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolate,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useAppearance } from '../context/AppearanceContext';
import { timestamp } from '../context/AppDataContext';
import { hapticImpact, hapticTick } from '../utils/haptics';

interface Props {
  recording: boolean;
  /** Finger position while recording; the "slide to cancel" text follows it. */
  dragX: SharedValue<number>;
  onStart: () => void;
  /** Called on release with the length in seconds. */
  onFinish: (seconds: number) => void;
  onCancel: () => void;
  /** The button was only tapped. */
  onTooShort: () => void;
}

const CANCEL_DISTANCE = -110;
const MIN_HOLD_MS = 500;

export default function VoiceRecorderButton({ recording, dragX, onStart, onFinish, onCancel, onTooShort }: Props) {
  const { colors } = useAppearance();
  const startedAt = useRef(0);
  const active = useRef(false);
  const pulse = useSharedValue(0);
  const grow = useSharedValue(0);

  useEffect(() => {
    grow.set(withTiming(recording ? 1 : 0, { duration: 180, easing: Easing.out(Easing.quad) }));
    if (recording) {
      pulse.set(withRepeat(withSequence(withTiming(1, { duration: 420 }), withTiming(0, { duration: 420 })), -1));
    } else {
      cancelAnimation(pulse);
      pulse.set(0);
    }
  }, [recording, grow, pulse]);

  const stop = (cancelled: boolean) => {
    if (!active.current) return;
    active.current = false;
    dragX.set(withTiming(0, { duration: 120 }));
    const held = timestamp() - startedAt.current;
    if (cancelled) onCancel();
    else if (held < MIN_HOLD_MS) onTooShort();
    else onFinish(Math.max(1, Math.round(held / 1000)));
  };

  // The callbacks only start and stop state, so they run on the JS thread.
  const hold = usePanGesture({
    runOnJS: true,
    minDistance: 0,
    shouldCancelWhenOutside: false,
    onBegin: () => {
      active.current = true;
      startedAt.current = timestamp();
      hapticImpact();
      onStart();
    },
    onUpdate: (e) => {
      if (!active.current) return;
      dragX.set(Math.min(0, e.translationX));
      if (e.translationX < CANCEL_DISTANCE) {
        hapticTick();
        stop(true);
      }
    },
    // `canceled`: the system took the touch (back gesture, incoming call), so
    // nothing may be sent by accident.
    onFinalize: (e) => stop(e.canceled),
  });

  const circleStyle = useAnimatedStyle(() => ({
    opacity: grow.get(),
    transform: [{ translateX: dragX.get() * 0.6 }, { scale: grow.get() * (1 + pulse.get() * 0.12) }],
  }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: grow.get() * 0.25,
    transform: [{ translateX: dragX.get() * 0.6 }, { scale: interpolate(pulse.get(), [0, 1], [1.15, 1.45]) * grow.get() }],
  }));

  return (
    <GestureDetector gesture={hold}>
      <View
        style={styles.button}
        accessible
        accessibilityRole="button"
        accessibilityLabel="Record voice message"
        accessibilityHint="Hold to record, slide left to cancel"
        collapsable={false}
      >
        <Animated.View style={[styles.circle, { backgroundColor: colors.button }, haloStyle]} pointerEvents="none" />
        <Animated.View style={[styles.circle, { backgroundColor: colors.button }, circleStyle]} pointerEvents="none">
          <MaterialCommunityIcons name="microphone" size={34} color="#FFFFFF" />
        </Animated.View>
        {recording ? null : (
          <View style={[styles.rest, { backgroundColor: colors.button }]}>
            <MaterialCommunityIcons name="microphone" size={22} color="#FFFFFF" />
          </View>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  rest: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  circle: { position: 'absolute', width: 86, height: 86, borderRadius: 43, right: -18, bottom: -16, alignItems: 'center', justifyContent: 'center' },
});
