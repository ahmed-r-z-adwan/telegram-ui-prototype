import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

/** Round floating button in the bottom-right corner (compose, next, create). */
export default function FloatingActionButton({ icon, label, onPress, disabled }: Props) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.fab,
        { backgroundColor: disabled ? colors.badgeMuted : colors.fab, bottom: 16 + insets.bottom },
      ]}
      android_ripple={{ color: 'rgba(255,255,255,0.3)', borderless: false }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
    >
      <Ionicons name={icon} size={26} color="#FFFFFF" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    right: 16,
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
