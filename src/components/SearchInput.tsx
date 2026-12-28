import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import { Glass } from './Glass';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  /** "header": glass pill in the app bar. "list": grey field inside a list. */
  variant?: 'header' | 'list';
  /** The field lies on a grey screen, so it is white (or card-coloured). */
  onGrey?: boolean;
}

/** Rounded search field with a clear button. */
export default function SearchInput({ value, onChangeText, placeholder = 'Search', autoFocus, variant = 'list', onGrey }: Props) {
  const { colors } = useAppearance();
  const hintColor = colors.textSecondary;

  const field = (
    <>
      <Ionicons name="search" size={20} color={hintColor} style={styles.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={hintColor}
        autoFocus={autoFocus}
        style={[styles.input, { color: colors.text }]}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={placeholder}
      />
      {value ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
          <Ionicons name="close" size={22} color={hintColor} />
        </Pressable>
      ) : null}
    </>
  );
  if (variant === 'header') {
    return (
      <Glass radius={23} tone="field" style={[styles.wrap, styles.header]}>
        {field}
      </Glass>
    );
  }
  return <View style={[styles.wrap, styles.list, { backgroundColor: onGrey ? colors.background : colors.field }]}>{field}</View>;
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', paddingLeft: 13, paddingRight: 13 },
  header: { height: 46 },
  list: { marginHorizontal: 12, marginVertical: 8, borderRadius: 20, height: 40 },
  icon: { marginRight: 8 },
  input: { flex: 1, fontSize: 16.5, paddingVertical: 0 },
});
