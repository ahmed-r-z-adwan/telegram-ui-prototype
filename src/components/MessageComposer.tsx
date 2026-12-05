/**
 * Bottom input bar of a chat. Calls onSend with the trimmed text; the send
 * button is disabled while the field is empty.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  onSend: (text: string) => void;
  placeholder?: string;
}

export default function MessageComposer({ onSend, placeholder = 'Message' }: Props) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0;

  const send = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <View style={[styles.bar, { backgroundColor: colors.inputBackground, paddingBottom: Math.max(insets.bottom, 0) }]}>
      <Pressable
        style={styles.icon}
        onPress={() => setText((t) => `${t}🙂`)}
        accessibilityRole="button"
        accessibilityLabel="Insert emoji"
        hitSlop={6}
      >
        <Ionicons name="happy-outline" size={26} color={colors.textSecondary} />
      </Pressable>
      <TextInput
        style={[styles.input, { color: colors.text }]}
        value={text}
        onChangeText={setText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        multiline
        maxLength={4096}
        accessibilityLabel="Message input"
      />
      <Pressable
        style={styles.icon}
        onPress={send}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send message"
        accessibilityState={{ disabled: !canSend }}
        hitSlop={6}
      >
        <Ionicons name="send" size={24} color={canSend ? colors.primary : colors.textSecondary} style={{ opacity: canSend ? 1 : 0.5 }} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'flex-end', minHeight: 52, paddingHorizontal: 4 },
  icon: { width: 48, height: 52, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, fontSize: 17, paddingTop: 14, paddingBottom: 14, maxHeight: 140 },
});
