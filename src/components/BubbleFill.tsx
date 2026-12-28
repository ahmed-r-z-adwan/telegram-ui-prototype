/**
 * Gradient for outgoing bubbles. As in Telegram, all bubbles are windows onto
 * ONE gradient that stands still behind the chat, so a bubble changes colour
 * while it scrolls up or down the screen.
 *
 * The chat list is inverted: a cell that starts `y` below the newest message
 * has its bottom edge `y - scroll` above the bottom of the list. Moving the
 * gradient by exactly that distance keeps it fixed to the screen. This is
 * plain arithmetic on the UI thread; nothing is measured while scrolling.
 */
import { LinearGradient } from 'expo-linear-gradient';
import React, { createContext, useContext, useEffect } from 'react';
import { LayoutChangeEvent, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import Animated, { SharedValue, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import type { Gradient } from '../theme/colors';
import BubbleTail from './BubbleTail';

/** Where each cell of the list is; the swipe gesture looks rows up here. */
export type CellPlaces = Map<string, { y: number; height: number }>;

interface ListValue {
  scroll: SharedValue<number>;
  /** Height of the list on screen, which is also the height of the gradient. */
  height: number;
  places: CellPlaces;
}

export const GradientListContext = createContext<ListValue | null>(null);
const CellContext = createContext<SharedValue<number> | null>(null);

/** FlatList cell that remembers its own position for the bubble inside it. */
export function GradientCell({ children, onLayout, cellKey, style }: ViewProps & { cellKey: string }) {
  const y = useSharedValue(0);
  const places = useContext(GradientListContext)?.places;
  useEffect(() => () => void places?.delete(cellKey), [places, cellKey]);
  return (
    <CellContext.Provider value={y}>
      <View
        style={style}
        onLayout={(e: LayoutChangeEvent) => {
          const { y: top, height } = e.nativeEvent.layout;
          y.set(top);
          places?.set(cellKey, { y: top, height });
          onLayout?.(e);
        }}
      >
        {children}
      </View>
    </CellContext.Provider>
  );
}

export function BubbleFill({ gradient, corners }: { gradient: Gradient; corners: ViewStyle }) {
  const list = useContext(GradientListContext);
  const cell = useContext(CellContext);
  return (
    <View style={[StyleSheet.absoluteFill, styles.clip, corners]} pointerEvents="none">
      {list && cell ? <Window gradient={gradient} list={list} cell={cell} /> : <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} />}
    </View>
  );
}

function Window({ gradient, list, cell }: { gradient: Gradient; list: ListValue; cell: SharedValue<number> }) {
  const { scroll, height } = list;
  const still = useAnimatedStyle(() => ({ transform: [{ translateY: cell.get() - scroll.get() }] }));
  return (
    <Animated.View style={[styles.window, { height }, still]}>
      <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

/** Tail in the colour the gradient has at the bottom edge of the bubble. */
export function GradientTail({ gradient }: { gradient: Gradient }) {
  const list = useContext(GradientListContext);
  const cell = useContext(CellContext);
  if (!list || !cell) return <BubbleTail color={gradient[1]} side="right" />;
  return <MovingTail gradient={gradient} list={list} cell={cell} />;
}

function MovingTail({ gradient, list, cell }: { gradient: Gradient; list: ListValue; cell: SharedValue<number> }) {
  const { scroll, height } = list;
  // The lower colour laid over the upper one mixes exactly like the gradient.
  const lower = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0, 1 - (cell.get() - scroll.get()) / height)) }));
  return (
    <>
      <BubbleTail color={gradient[0]} side="right" />
      <Animated.View style={[StyleSheet.absoluteFill, lower]} pointerEvents="none">
        <BubbleTail color={gradient[1]} side="right" />
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  window: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
