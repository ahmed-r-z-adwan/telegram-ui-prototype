/**
 * "Blur only when the screen is still."
 *
 * Blurring what is under the glass again in every frame was the most expensive
 * thing in the app: a chat scrolled at 34 ms per frame on a Galaxy A53, and at
 * 13 ms without the blur. Nobody can see a blur while it moves, so the glass
 * always keeps its colour, and its blur rests while something moves.
 *
 * One value serves every glass, because only one screen moves at a time. It
 * lives on the UI thread: nothing renders again, and a busy app cannot delay it.
 */
import { makeMutable, withDelay, withSequence, withTiming } from 'react-native-reanimated';

/** 1 = the screen is still and the glass is blurred, 0 = something moves. */
export const stillness = makeMutable(1);

/** Swipes often follow each other, so the blur waits for a real stop. */
const REST_MS = 350;
/** One step: every step of a fade would be a new, expensive blur. */
const AT_ONCE = { duration: 0 };

/** Call it for every step of a movement; each call postpones the blur again. */
export function moved(restMs = REST_MS) {
  'worklet';
  stillness.set(withSequence(withTiming(0, AT_ONCE), withDelay(restMs, withTiming(1, AT_ONCE))));
}

/** For plain lists: <FlatList {...glassScroll} />. Screens with long lists use useGlassScroll. */
export const glassScroll = {
  onScrollBeginDrag: () => moved(4000), // until the end of the drag or of the fling
  onScrollEndDrag: () => moved(),
  onMomentumScrollBegin: () => moved(4000),
  onMomentumScrollEnd: () => moved(),
};
