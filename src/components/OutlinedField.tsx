import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  /** Small caption that sits on the outline. */
  label: string;
  active?: boolean;
  error?: boolean;
  children: React.ReactNode;
}

/** Rounded outline with its label on the line, as on Telegram's sign-in screens. */
export default function OutlinedField({ label, active, error, children }: Props) {
  const { colors } = useAppearance();
  const line = error ? colors.danger : active ? colors.primary : colors.badgeMuted;
  return (
    <View style={[styles.box, { borderColor: line, borderWidth: active || error ? 1.8 : 1 }]}>
      <Text style={[styles.label, { color: error ? colors.danger : active ? colors.primary : colors.textSecondary, backgroundColor: colors.background }]}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 58, borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  label: { position: 'absolute', left: 13, top: -9, fontSize: 13, lineHeight: 16, paddingHorizontal: 5 },
});
