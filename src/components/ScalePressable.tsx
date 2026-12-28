import React from 'react';
import { AccessibilityRole, AccessibilityState, GestureResponderEvent, Pressable, StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SPRING = { damping: 16, stiffness: 420, mass: 0.7 };

interface Props {
  onPress?: (event: GestureResponderEvent) => void;
  onLongPress?: (event: GestureResponderEvent) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /** How far the button sinks while it is held. */
  depth?: number;
  hitSlop?: number;
  accessibilityLabel: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: AccessibilityState;
  children: React.ReactNode;
}

/** A button that gives way under the finger and springs back, like Telegram's new round buttons. */
export default function ScalePressable({ depth = 0.08, style, children, accessibilityRole = 'button', ...rest }: Props) {
  const held = useSharedValue(0);
  const scale = useAnimatedStyle(() => ({ transform: [{ scale: 1 - held.get() * depth }] }));
  return (
    <AnimatedPressable
      {...rest}
      accessibilityRole={accessibilityRole}
      onPressIn={() => held.set(withSpring(1, SPRING))}
      onPressOut={() => held.set(withSpring(0, SPRING))}
      style={[style, scale]}
    >
      {children}
    </AnimatedPressable>
  );
}
