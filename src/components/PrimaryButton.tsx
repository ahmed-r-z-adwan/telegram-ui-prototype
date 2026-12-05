import React from 'react';
import { Pressable, StyleSheet, Text, ViewStyle } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  style?: ViewStyle;
}

/** Full-width rounded accent button ("Start Messaging", "Create Channel"). */
export default function PrimaryButton({ title, onPress, disabled, style }: Props) {
  const { colors } = useAppearance();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      android_ripple={{ color: 'rgba(255,255,255,0.25)' }}
      style={[styles.button, { backgroundColor: colors.primary, opacity: disabled ? 0.5 : 1 }, style]}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
    >
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 50, borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingHorizontal: 24 },
  text: { color: '#FFFFFF', fontSize: 16, fontWeight: '600', letterSpacing: 0.3 },
});
