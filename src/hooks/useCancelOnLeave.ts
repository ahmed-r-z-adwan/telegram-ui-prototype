import { type NavigationContainerRefWithCurrent, StackActions } from '@react-navigation/native';
import { useCallback, useEffect, useRef } from 'react';
import { AppState } from 'react-native';

import type { RootStackParamList } from '../navigation/types';

/** A screen younger than this was still opening when the user left the app. */
const STILL_OPENING_MS = 600;

/**
 * Leaving the app is the newest action, so it cancels a screen that was opened
 * in the same moment: coming back shows the screen the user knows.
 * Returns the handler for <NavigationContainer onStateChange>.
 */
export function useCancelOnLeave(navigation: NavigationContainerRefWithCurrent<RootStackParamList>) {
  const opened = useRef({ depth: 1, at: 0 });

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'background' || Date.now() - opened.current.at > STILL_OPENING_MS) return;
      if (navigation.isReady() && navigation.canGoBack()) navigation.dispatch(StackActions.pop(1));
    });
    return () => sub.remove();
  }, [navigation]);

  return useCallback((state?: { routes: unknown[] }) => {
    const depth = state?.routes.length ?? 1;
    if (depth === opened.current.depth) return;
    // Exactly one more screen: something was opened. Creating a group or a
    // channel replaces screens instead, and is never undone.
    opened.current = { depth, at: depth === opened.current.depth + 1 ? Date.now() : 0 };
  }, []);
}
