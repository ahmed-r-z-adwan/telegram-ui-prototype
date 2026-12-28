import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Slides out of the screen, e.g. while the list scrolls down. */
  hidden?: boolean;
  /** Rests on something else than the bottom of the screen (number pad). */
  inline?: boolean;
}

/** Round floating button in the bottom-right corner (compose, next, create). */
export default function FloatingActionButton({ icon, label, onPress, disabled, hidden = false, inline = false }: Props) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const away = useSharedValue(hidden ? 1 : 0);
  useEffect(() => {
    away.set(withTiming(hidden ? 1 : 0, { duration: 220 }));
  }, [hidden, away]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: away.get() * 140 }] }));

  return (
    <Animated.View style={[inline ? styles.inline : [styles.place, { bottom: 16 + insets.bottom }], slide]} pointerEvents={hidden ? 'none' : 'auto'}>
      <Pressable
        onPress={onPress}
        disabled={disabled}
        style={[styles.fab, { backgroundColor: disabled ? colors.badgeMuted : colors.fab }]}
        android_ripple={{ color: 'rgba(255,255,255,0.3)', borderless: false }}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: !!disabled }}
      >
        <Ionicons name={icon} size={26} color="#FFFFFF" />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  inline: { alignSelf: 'flex-end', marginRight: 16, marginBottom: 16 },
  place: { position: 'absolute', right: 16 },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    overflow: 'hidden',
  },
});
