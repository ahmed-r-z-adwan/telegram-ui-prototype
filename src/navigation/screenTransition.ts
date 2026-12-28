/**
 * How a screen opens and closes, with the values of Telegram for Android
 * (ActionBarLayout): it moves by 48 dp and fades, 150 ms, decelerating. The
 * screen below stands still, so only one layer moves.
 *
 * The stack keeps a closing screen mounted until this animation is over, so the
 * page never goes blank on the way back.
 */
import type { StackCardInterpolationProps, StackNavigationOptions } from '@react-navigation/stack';
import { Easing } from 'react-native';

const SLIDE = 48;
/** The animation, and the moment after it in which the new screen builds its glass. */
export const SCREEN_CHANGE_MS = 500;
/** Android's DecelerateInterpolator(1.5): 1 - (1 - t)^3. */
const timing = { animation: 'timing', config: { duration: 150, easing: Easing.out(Easing.cubic) } } as const;

export const screenTransition: StackNavigationOptions = {
  gestureEnabled: false,
  transitionSpec: { open: timing, close: timing },
  cardStyleInterpolator: ({ current }: StackCardInterpolationProps) => ({
    cardStyle: {
      opacity: current.progress,
      transform: [{ translateX: current.progress.interpolate({ inputRange: [0, 1], outputRange: [SLIDE, 0] }) }],
    },
  }),
};
