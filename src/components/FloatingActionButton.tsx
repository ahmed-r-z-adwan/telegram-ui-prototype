import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import Icon, { IconName } from './Icon';
import ScalePressable from './ScalePressable';

interface Props {
  icon: IconName;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Slides out of the screen, e.g. while the list scrolls down. */
  hidden?: boolean;
  /** Rests on something else than the bottom of the screen (number pad). */
  inline?: boolean;
  /** Extra distance from the bottom, e.g. the height of the tab bar. */
  lift?: number;
}

/** Round floating button in the bottom-right corner (compose, next, create). */
export default function FloatingActionButton({ icon, label, onPress, disabled, hidden = false, inline = false, lift = 0 }: Props) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const away = useSharedValue(hidden ? 1 : 0);
  useEffect(() => {
    away.set(withTiming(hidden ? 1 : 0, { duration: 220 }));
  }, [hidden, away]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: away.get() * (140 + lift) }] }));

  return (
    <Animated.View style={[inline ? styles.inline : [styles.place, { bottom: 16 + insets.bottom + lift }], slide]} pointerEvents={hidden ? 'none' : 'auto'}>
      <ScalePressable
        onPress={onPress}
        disabled={disabled}
        style={[styles.fab, { backgroundColor: disabled ? colors.badgeMuted : colors.button }]}
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
      >
        <Icon name={icon} size={25} color="#FFFFFF" />
      </ScalePressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  inline: { alignSelf: 'flex-end', marginRight: 16, marginBottom: 16 },
  place: { position: 'absolute', right: 16 },
  fab: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 2px 8px rgba(0,0,0,0.24)' },
});
