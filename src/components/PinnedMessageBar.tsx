import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';

import { useAppearance } from '../context/AppearanceContext';
import { Glass } from './Glass';

interface Props {
  text: string;
  /** Scrolls to the pinned message. */
  onPress: () => void;
  onUnpin: () => void;
}

export const PINNED_BAR_HEIGHT = 48;

/** "Pinned Message" pill that floats under the chat header. */
export default function PinnedMessageBar({ text, onPress, onUnpin }: Props) {
  const { colors } = useAppearance();
  return (
    <Animated.View entering={FadeInUp.duration(180)} exiting={FadeOutUp.duration(140)}>
      <Glass radius={PINNED_BAR_HEIGHT / 2} tone="chat" style={styles.bar}>
        <Pressable onPress={onPress} style={styles.main} accessibilityRole="button" accessibilityLabel={`Pinned message: ${text}`}>
          <View style={[styles.line, { backgroundColor: colors.primary }]} />
          <View style={styles.texts}>
            <Text style={[styles.title, { color: colors.primary }]}>Pinned Message</Text>
            <Text style={[styles.text, { color: colors.textSecondary }]} numberOfLines={1}>
              {text}
            </Text>
          </View>
        </Pressable>
        <Pressable onPress={onUnpin} style={styles.close} accessibilityRole="button" accessibilityLabel="Unpin message" hitSlop={4}>
          <Ionicons name="close" size={20} color={colors.composerIcon} />
        </Pressable>
      </Glass>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', height: PINNED_BAR_HEIGHT },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', height: PINNED_BAR_HEIGHT, paddingLeft: 15 },
  line: { width: 3, height: 32, borderRadius: 2, marginRight: 10 },
  texts: { flex: 1 },
  title: { fontSize: 14, fontWeight: '600' },
  text: { textAlign: 'left', fontSize: 14, marginTop: 1 },
  close: { width: 46, height: PINNED_BAR_HEIGHT, alignItems: 'center', justifyContent: 'center' },
});
