/**
 * One page of the media viewer: pinch or double-tap to zoom, drag to look
 * around while zoomed, drag up or down to close, tap to hide the bars.
 */
import React, { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View } from 'react-native';
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, { SharedValue, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

interface Props {
  source: ImageSourcePropType | undefined;
  label: string;
  /** Vertical drag distance, shared with the viewer so it can fade out. */
  dragY: SharedValue<number>;
  onZoomChange: (zoomed: boolean) => void;
  onTap: () => void;
  onClose: () => void;
}

const MAX_SCALE = 4;
/** A finger that travels further is swiping, not tapping. */
const TAP_SLOP = 12;
const DOUBLE_TAP_SCALE = 2.5;
const CLOSE_DISTANCE = 110;

export default function ZoomableImage({ source, label, dragY, onZoomChange, onTap, onClose }: Props) {
  const { width, height } = useSafeAreaFrame();
  const [zoomed, setZoomed] = useState(false);
  const scale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  // Values at the moment the current gesture started.
  const startScale = useSharedValue(1);
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);

  // The pictures are 4:3 and fill the width.
  const imageHeight = Math.min(height, width * 0.75);

  const report = (next: boolean) => {
    setZoomed(next);
    onZoomChange(next);
  };

  /** Keeps the picture edges from being dragged inside the screen. */
  const limit = (value: number, size: number, screen: number, s: number) => {
    'worklet';
    const room = Math.max(0, (size * s - screen) / 2);
    return Math.min(room, Math.max(-room, value));
  };

  const settle = () => {
    'worklet';
    const s = Math.min(MAX_SCALE, Math.max(1, scale.get()));
    scale.set(withTiming(s, { duration: 180 }));
    x.set(withTiming(limit(x.get(), width, width, s), { duration: 180 }));
    y.set(withTiming(limit(y.get(), imageHeight, height, s), { duration: 180 }));
    scheduleOnRN(report, s > 1.01);
  };

  const pinch = usePinchGesture({
    onActivate: () => {
      'worklet';
      startScale.set(scale.get());
      startX.set(x.get());
      startY.set(y.get());
    },
    onUpdate: (e) => {
      'worklet';
      const next = Math.min(MAX_SCALE * 1.2, Math.max(0.8, startScale.get() * e.scale));
      const ratio = next / startScale.get();
      // The point between the fingers stays where it is.
      const fx = e.focalX - width / 2;
      const fy = e.focalY - height / 2;
      scale.set(next);
      x.set(fx - (fx - startX.get()) * ratio);
      y.set(fy - (fy - startY.get()) * ratio);
    },
    onDeactivate: settle,
  });

  const move = usePanGesture({
    enabled: zoomed,
    minDistance: 4,
    onActivate: () => {
      'worklet';
      startX.set(x.get());
      startY.set(y.get());
    },
    onUpdate: (e) => {
      'worklet';
      x.set(limit(startX.get() + e.translationX, width, width, scale.get()));
      y.set(limit(startY.get() + e.translationY, imageHeight, height, scale.get()));
    },
  });

  const dismiss = usePanGesture({
    enabled: !zoomed,
    maxPointers: 1,
    activeOffsetY: [-14, 14],
    failOffsetX: [-14, 14], // horizontal drags page through the photos
    onUpdate: (e) => {
      'worklet';
      dragY.set(e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (Math.abs(e.translationY) > CLOSE_DISTANCE || Math.abs(e.velocityY) > 1100) scheduleOnRN(onClose);
      else dragY.set(withTiming(0, { duration: 180 }));
    },
  });

  const doubleTap = useTapGesture({
    numberOfTaps: 2,
    maxDistance: TAP_SLOP,
    onActivate: (e) => {
      'worklet';
      if (scale.get() > 1.01) {
        scale.set(withTiming(1, { duration: 220 }));
        x.set(withTiming(0, { duration: 220 }));
        y.set(withTiming(0, { duration: 220 }));
        scheduleOnRN(report, false);
      } else {
        const s = DOUBLE_TAP_SCALE;
        scale.set(withTiming(s, { duration: 220 }));
        x.set(withTiming(limit((width / 2 - e.x) * (s - 1), width, width, s), { duration: 220 }));
        y.set(withTiming(limit((height / 2 - e.y) * (s - 1), imageHeight, height, s), { duration: 220 }));
        scheduleOnRN(report, true);
      }
    },
  });
  const tap = useTapGesture({
    maxDistance: TAP_SLOP,
    onActivate: () => {
      'worklet';
      scheduleOnRN(onTap);
    },
  });

  const taps = useExclusiveGestures(doubleTap, tap);
  const gesture = useSimultaneousGestures(pinch, move, dismiss, taps);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: scale.get() }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <View style={[styles.page, { width, height }]} collapsable={false}>
        <Animated.View style={style}>
          <Image source={source} fadeDuration={0} style={{ width, height: imageHeight }} resizeMode="contain" accessibilityLabel={label} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  page: { alignItems: 'center', justifyContent: 'center' },
});
