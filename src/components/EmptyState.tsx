import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  message?: string;
}

export default function EmptyState({ icon, title, message }: Props) {
  const { colors } = useAppearance();
  return (
    <View style={styles.wrap}>
      <Ionicons name={icon} size={64} color={colors.textSecondary} style={styles.icon} />
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, minHeight: 260 },
  icon: { marginBottom: 12, opacity: 0.7 },
  title: { fontSize: 18, fontWeight: '500', textAlign: 'center' },
  message: { fontSize: 15, textAlign: 'center', marginTop: 6, lineHeight: 21 },
});
