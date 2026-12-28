import type { Component } from 'react';
import { useAnimatedReaction, useAnimatedRef, useScrollOffset } from 'react-native-reanimated';

import { moved } from '../utils/stillness';

/**
 * Ref and scroll position for a list that moves under glass. The position is
 * followed on the UI thread, so the blur rests from the first moving frame.
 */
export function useGlassScroll<List extends Component>() {
  const ref = useAnimatedRef<List>();
  const offset = useScrollOffset(ref);
  useAnimatedReaction(
    () => offset.get(),
    (now, before) => {
      if (before !== null && now !== before) moved();
    },
  );
  return { ref, offset };
}
