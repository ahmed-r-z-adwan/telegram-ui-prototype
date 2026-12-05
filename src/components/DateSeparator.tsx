import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';

/** Centred pill used for date separators and service messages. */
export default function DateSeparator({ label }: { label: string }) {
  const { colors } = useAppearance();
  return (
    <View style={styles.wrap}>
      <View style={[styles.pill, { backgroundColor: colors.serviceBubble }]}>
        <Text style={[styles.text, { color: colors.serviceText }]}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', marginVertical: 8, paddingHorizontal: 24 },
  pill: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 3 },
  text: { fontSize: 14, fontWeight: '500', textAlign: 'center' },
});
