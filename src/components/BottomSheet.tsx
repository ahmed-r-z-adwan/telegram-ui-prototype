/**
 * Sheet that slides up from the bottom. Close it with the back button, by
 * tapping outside, or by dragging the handle down.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  visible: boolean;
  title: string;
  onClose: () => void;
  /** Share of the window height. */
  heightRatio?: number;
  children: React.ReactNode;
}

export default function BottomSheet(props: Props) {
  // The sheet is built the first time it opens and stays mounted while it slides out.
  const [mounted, setMounted] = useState(props.visible);
  if (props.visible && !mounted) setMounted(true);
  const onGone = useCallback(() => setMounted(false), []);
  return mounted ? <Sheet {...props} onGone={onGone} /> : null;
}

function Sheet({ visible, title, onClose, heightRatio = 0.62, children, onGone }: Props & { onGone: () => void }) {
  const { colors } = useAppearance();
  const { height: windowHeight } = useSafeAreaFrame();
  const insets = useSafeAreaInsets();
  const height = Math.round(windowHeight * heightRatio);
  const y = useSharedValue(height);

  useEffect(() => {
    if (visible) {
      y.set(withTiming(0, { duration: 260, easing: Easing.out(Easing.cubic) }));
    } else {
      y.set(
        withTiming(height, { duration: 200, easing: Easing.in(Easing.quad) }, (finished) => {
          'worklet';
          if (finished) scheduleOnRN(onGone);
        }),
      );
    }
  }, [visible, height, y, onGone]);

  const drag = usePanGesture({
    onUpdate: (e) => {
      'worklet';
      y.set(Math.max(0, e.translationY));
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > height * 0.25 || e.velocityY > 900) scheduleOnRN(onClose);
      else y.set(withTiming(0, { duration: 180 }));
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [0, height], [1, 0], 'clamp') }));

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <GestureHandlerRootView style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.dim, dimStyle]}>
          <Pressable style={styles.root} onPress={onClose} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View
          pointerEvents={visible ? 'auto' : 'none'} // a quick second tap must not send twice
          style={[styles.sheet, { height, backgroundColor: colors.background, paddingBottom: insets.bottom }, sheetStyle]}
        >
          <GestureDetector gesture={drag}>
            <View style={styles.header}>
              <View style={[styles.handle, { backgroundColor: colors.badgeMuted }]} />
              <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
            </View>
          </GestureDetector>
          {children}
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  dim: { backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 26, borderTopRightRadius: 26, overflow: 'hidden' },
  header: { paddingTop: 8, paddingHorizontal: 20, paddingBottom: 12 },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, marginBottom: 12 },
  title: { fontSize: 19, fontWeight: '600' },
});
