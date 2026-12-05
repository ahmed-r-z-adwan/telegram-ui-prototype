import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  /** "header": white text on the app bar. "list": grey field inside a list. */
  variant?: 'header' | 'list';
}

export default function SearchInput({ value, onChangeText, placeholder = 'Search', autoFocus, variant = 'list' }: Props) {
  const { colors } = useAppearance();
  const onHeader = variant === 'header';
  const textColor = onHeader ? colors.headerText : colors.text;
  const hintColor = onHeader ? colors.headerSubtext : colors.textSecondary;

  return (
    <View style={[styles.wrap, !onHeader && { backgroundColor: colors.sectionBackground }, !onHeader && styles.listWrap]}>
      {!onHeader ? <Ionicons name="search" size={20} color={hintColor} style={styles.icon} /> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={hintColor}
        autoFocus={autoFocus}
        style={[styles.input, { color: textColor }]}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
          <Ionicons name="close" size={22} color={hintColor} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingRight: 12 },
  listWrap: { flex: 0, marginHorizontal: 12, marginVertical: 8, borderRadius: 20, height: 40, paddingLeft: 10 },
  icon: { marginRight: 6 },
  input: { flex: 1, fontSize: 17, paddingVertical: 0 },
});
