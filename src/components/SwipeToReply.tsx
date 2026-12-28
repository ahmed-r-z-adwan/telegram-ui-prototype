/**
 * Drag a message to the left to answer it, as in Telegram for Android. The row
 * follows the finger, a reply arrow appears, and letting go after the threshold
 * calls onReply.
 *
 * There is ONE gesture for the whole list instead of one per message. When the
 * drag starts, `rowAt` tells which message is under the finger, and only that
 * row renders again. A message that nobody drags therefore costs nothing, which
 * cut the time to open a chat by about a quarter.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { AnimatedStyle, interpolate, SharedValue, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useAppearance } from '../context/AppearanceContext';
import { hapticTick } from '../utils/haptics';

const THRESHOLD = 52;
const MAX_DRAG = 76;

/** Remembers which row is being dragged and tells only the rows that change. */
function createDraggedRow() {
  let id: string | null = null;
  const listeners = new Set<() => void>();
  return {
    get: () => id,
    set: (next: string | null) => {
      if (next === id) return;
      id = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

interface Swipe {
  dragged: ReturnType<typeof createDraggedRow>;
  offset: SharedValue<number>;
  /** true once the row under the finger is ready to move. */
  ready: SharedValue<boolean>;
  rowStyle: AnimatedStyle<ViewStyle>;
}

const SwipeContext = createContext<Swipe | null>(null);

interface AreaProps {
  /** Id of the message at this height of the list, if it can be answered. */
  rowAt: (y: number) => string | undefined;
  onReply: (id: string) => void;
  children: React.ReactNode;
}

/** Wraps the message list and owns the gesture. */
export function SwipeToReplyArea({ rowAt, onReply, children }: AreaProps) {
  const [dragged] = useState(createDraggedRow);
  const offset = useSharedValue(0);
  const armed = useSharedValue(false);
  const ready = useSharedValue(false);
  const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));
  const [swipe] = useState<Swipe>(() => ({ dragged, offset, ready, rowStyle }));

  const begin = (y: number) => dragged.set(rowAt(y) ?? null);
  const finish = (reply: boolean) => {
    const id = dragged.get();
    if (reply && id) onReply(id);
  };
  const release = () => dragged.set(null);

  const pan = usePanGesture({
    // Only a clearly horizontal drag to the left; vertical drags scroll the list.
    activeOffsetX: [-14, 10000],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      'worklet';
      offset.set(0);
      ready.set(false);
      scheduleOnRN(begin, e.y);
    },
    onUpdate: (e) => {
      'worklet';
      if (!ready.get()) return;
      const next = Math.max(-MAX_DRAG, Math.min(0, e.translationX));
      offset.set(next);
      const nowArmed = next <= -THRESHOLD;
      if (nowArmed && !armed.get()) scheduleOnRN(hapticTick);
      armed.set(nowArmed);
    },
    onDeactivate: () => {
      'worklet';
      scheduleOnRN(finish, armed.get());
      armed.set(false);
      ready.set(false);
      offset.set(
        withSpring(0, { mass: 1, damping: 24, stiffness: 260 }, (finished) => {
          'worklet';
          if (finished) scheduleOnRN(release);
        }),
      );
    },
  });

  return (
    <SwipeContext.Provider value={swipe}>
      <GestureDetector gesture={pan}>
        <View style={styles.area} collapsable={false}>
          {children}
        </View>
      </GestureDetector>
    </SwipeContext.Provider>
  );
}

/** One message row; it moves only while it is the dragged one. */
export function SwipeRow({ id, children }: { id: string; children: React.ReactNode }) {
  const swipe = useContext(SwipeContext);
  if (!swipe) throw new Error('SwipeRow must be used inside SwipeToReplyArea');
  const isDragged = useSyncExternalStore(swipe.dragged.subscribe, () => swipe.dragged.get() === id);
  return (
    <>
      {isDragged ? <ReplyArrow swipe={swipe} /> : null}
      <Animated.View style={isDragged ? swipe.rowStyle : null}>{children}</Animated.View>
    </>
  );
}

function ReplyArrow({ swipe: { offset, ready } }: { swipe: Swipe }) {
  const { colors } = useAppearance();
  // The row has its moving style now, so it may follow the finger.
  useLayoutEffect(() => ready.set(true), [ready]);
  const style = useAnimatedStyle(() => {
    const progress = interpolate(offset.get(), [-THRESHOLD, -12, 0], [1, 0, 0], 'clamp');
    return { opacity: progress, transform: [{ scale: 0.6 + progress * 0.4 }] };
  });
  return (
    <Animated.View style={[styles.icon, { backgroundColor: colors.serviceBubble }, style]} pointerEvents="none">
      <Ionicons name="arrow-undo" size={18} color="#FFFFFF" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  area: { flex: 1 },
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
