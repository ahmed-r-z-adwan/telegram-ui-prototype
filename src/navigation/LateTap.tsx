/**
 * Taps that were meant for the chat list. Nobody can read a new screen and
 * answer it within 300 ms, so a finger that lands on a chat in its first moment
 * was still aiming at the list. The chat hands such a tap down to the row at
 * that place, and the newest chat wins (see newestTapRouter).
 */
import React, { RefObject, useEffect, useRef, useState } from 'react';
import { GestureResponderEvent, StyleSheet, View } from 'react-native';

const TOO_EARLY_MS = 300;

interface Row {
  view: RefObject<React.ComponentRef<typeof View> | null>;
  onPress: () => void;
}
const rows = new Set<Row>();

/** Makes a row of the chat list reachable for late taps. Returns its ref. */
export function useLateTapRow(onPress: () => void) {
  const view = useRef<React.ComponentRef<typeof View>>(null);
  useEffect(() => {
    const row = { view, onPress };
    rows.add(row);
    return () => void rows.delete(row);
  }, [onPress]);
  return view;
}

function pressRowAt(x: number, y: number) {
  rows.forEach((row) =>
    // The page position of a touch and of `measure` start at the same corner.
    row.view.current?.measure((_x, _y, width, height, left, top) => {
      if (x >= left && x < left + width && y >= top && y < top + height) row.onPress();
    }),
  );
}

interface NavigationState {
  index: number;
  routes: readonly { name: string; state?: { index?: number } }[];
}

/** Screen layout of the chats: covers a chat for its first moment. */
export function OpeningChat({ getState, children }: { getState: () => NavigationState; children: React.ReactNode }) {
  const [opening, setOpening] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setOpening(false), TOO_EARLY_MS);
    return () => clearTimeout(timer);
  }, []);

  const handDown = (e: GestureResponderEvent) => {
    const { index, routes } = getState();
    const below = routes[index - 1];
    const listIsBelow = below?.name === 'Main' && (below.state?.index ?? 0) === 0; // its first tab
    if (listIsBelow) pressRowAt(e.nativeEvent.pageX, e.nativeEvent.pageY);
  };

  return (
    <>
      {children}
      {opening ? <View style={StyleSheet.absoluteFill} onStartShouldSetResponder={() => true} onResponderGrant={handDown} /> : null}
    </>
  );
}
