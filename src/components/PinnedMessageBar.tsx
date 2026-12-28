import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  text: string;
  /** Scrolls to the pinned message. */
  onPress: () => void;
  onUnpin: () => void;
}

/** "Pinned Message" bar under the chat header. */
export default function PinnedMessageBar({ text, onPress, onUnpin }: Props) {
  const { colors } = useAppearance();
  return (
    <Animated.View entering={FadeInUp.duration(180)} style={[styles.bar, { backgroundColor: colors.inputBackground }]}>
      <Pressable onPress={onPress} android_ripple={{ color: colors.ripple }} style={styles.main} accessibilityRole="button" accessibilityLabel={`Pinned message: ${text}`}>
        <View style={[styles.line, { backgroundColor: colors.primary }]} />
        <View style={styles.texts}>
          <Text style={[styles.title, { color: colors.primary }]}>Pinned Message</Text>
          <Text style={[styles.text, { color: colors.textSecondary }]} numberOfLines={1}>
            {text}
          </Text>
        </View>
      </Pressable>
      <Pressable onPress={onUnpin} style={styles.close} accessibilityRole="button" accessibilityLabel="Unpin message" hitSlop={4}>
        <Ionicons name="close" size={20} color={colors.textSecondary} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', minHeight: 50, boxShadow: '0px 1px 2px rgba(0,0,0,0.12)', zIndex: 1 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingLeft: 12, paddingVertical: 5 },
  line: { width: 2.5, height: 34, borderRadius: 2, marginRight: 10 },
  texts: { flex: 1 },
  title: { fontSize: 14, fontWeight: '500' },
  text: { fontSize: 14, marginTop: 1 },
  close: { width: 48, height: 50, alignItems: 'center', justifyContent: 'center' },
});
