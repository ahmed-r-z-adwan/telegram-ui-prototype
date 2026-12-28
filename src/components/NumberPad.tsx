/**
 * The number pad Telegram for Android shows on its sign-in screens instead of
 * the system keyboard.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import { hapticTick } from '../utils/haptics';
import Icon from './Icon';

interface Props {
  onDigit: (digit: string) => void;
  onBackspace: () => void;
}

const ROWS: [string, string][][] = [
  [['1', ''], ['2', 'ABC'], ['3', 'DEF']],
  [['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO']],
  [['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ']],
];

export default function NumberPad({ onDigit, onBackspace }: Props) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();

  const key = (digit: string, letters: string) => (
    <Pressable
      key={digit}
      onPress={() => {
        hapticTick();
        onDigit(digit);
      }}
      android_ripple={{ color: colors.ripple }}
      style={[styles.key, { backgroundColor: colors.sectionBackground }]}
      accessibilityRole="keyboardkey"
      accessibilityLabel={digit}
    >
      <Text style={[styles.digit, { color: colors.text }]}>{digit}</Text>
      <Text style={[styles.letters, { color: colors.textSecondary }]} numberOfLines={1}>{letters}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.pad, { paddingBottom: insets.bottom + 8 }]}>
      {ROWS.map((row) => (
        <View key={row[0][0]} style={styles.row}>
          {row.map(([digit, letters]) => key(digit, letters))}
        </View>
      ))}
      <View style={styles.row}>
        <View style={styles.empty} />
        {key('0', '+')}
        <Pressable
          onPress={() => {
            hapticTick();
            onBackspace();
          }}
          android_ripple={{ color: colors.ripple }}
          style={[styles.key, { backgroundColor: colors.sectionBackground }]}
          accessibilityRole="keyboardkey"
          accessibilityLabel="Backspace"
        >
          <Icon name="backspace-outline" size={24} color={colors.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: 10, gap: 6 },
  row: { flexDirection: 'row', gap: 6 },
  key: { flex: 1, height: 48, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  empty: { flex: 1 },
  digit: { fontSize: 24, width: 24 },
  letters: { fontSize: 13, minWidth: 40 },
});
