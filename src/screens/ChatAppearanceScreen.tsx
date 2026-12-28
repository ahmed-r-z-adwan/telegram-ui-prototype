// Screen 20 — Chat Appearance (theme, accent colour, text size + live preview)
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ChatWallpaper from '../components/ChatWallpaper';
import DateSeparator from '../components/DateSeparator';
import MessageBubble from '../components/MessageBubble';
import { GlassScreen, useHeaderSpace } from '../components/Glass';
import ScreenHeader from '../components/ScreenHeader';
import { SettingsSection } from '../components/SettingsRow';
import { useAppearance } from '../context/AppearanceContext';
import { useThemeReveal } from '../context/ThemeRevealContext';
import type { ThemeMode } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { ACCENTS, buildPalette, TEXT_SIZE_MAX, TEXT_SIZE_MIN } from '../theme/colors';
import { glassScroll } from '../utils/stillness';

const SIZES: number[] = [];
for (let s = TEXT_SIZE_MIN; s <= TEXT_SIZE_MAX; s += 2) SIZES.push(s);

export default function ChatAppearanceScreen(_props: ScreenProps<'ChatAppearance'>) {
  const { colors, settings, setAccent, setTextSize } = useAppearance();
  const { switchTheme } = useThemeReveal();
  // Fixed once so the preview times do not change on every render.
  const [now] = useState(() => Date.now());
  const space = { paddingTop: useHeaderSpace(4), paddingBottom: useSafeAreaInsets().bottom + 20 };

  const themeCard = (mode: ThemeMode, label: string) => {
    const p = buildPalette(mode, settings.accent);
    const active = settings.theme === mode;
    return (
      <Pressable
        onPress={(e) => switchTheme(mode, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })}
        style={styles.themeCardWrap}
        accessibilityRole="radio"
        accessibilityState={{ checked: active }}
        accessibilityLabel={`${label} theme`}
      >
        <View style={[styles.themeCard, { backgroundColor: mode === 'dark' ? '#1D2733' : '#B0CEA0', borderColor: active ? colors.primary : colors.separator }]}>
          <View style={[styles.miniBubble, { backgroundColor: p.inBubble, alignSelf: 'flex-start' }]} />
          <LinearGradient colors={p.outGradient ?? [p.outBubble, p.outBubble]} style={[styles.miniBubble, styles.miniOut]} />
        </View>
        <View style={styles.themeLabelRow}>
          <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={18} color={active ? colors.primary : colors.textSecondary} />
          <Text style={[styles.themeLabel, { color: colors.text }]}>{label}</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <GlassScreen background={colors.sectionBackground} header={<ScreenHeader title="Chat Appearance" />}>
      <ScrollView {...glassScroll} contentContainerStyle={space} showsVerticalScrollIndicator={false}>
        {/* Live preview built from the same MessageBubble used in chats */}
        <View style={styles.preview} accessibilityLabel="Conversation preview">
          <ChatWallpaper>
            <View style={styles.previewInner}>
              <DateSeparator label="Today" />
              <MessageBubble text="Good morning! 👋" date={now - 3600000} isOutgoing={false} senderName="Emma Wilson" senderColor="#C7508B" showTail={false} />
              <MessageBubble text="Are we still meeting at the library?" date={now - 3500000} isOutgoing={false} joinsPrevious />
              <MessageBubble
                text="Yes! See you at 10 📚"
                date={now - 3400000}
                isOutgoing
                status="read"
                reply={{ name: 'Emma Wilson', text: 'Are we still meeting at the library?' }}
              />
            </View>
          </ChatWallpaper>
        </View>

        <SettingsSection title="Message Text Size">
          <View style={styles.sizeRow}>
            <Text style={[styles.smallA, { color: colors.textSecondary }]}>A</Text>
            <View style={styles.track}>
              <View style={[styles.trackLine, { backgroundColor: colors.separator }]} />
              {SIZES.map((size) => {
                const active = size === settings.textSize;
                const passed = size <= settings.textSize;
                return (
                  <Pressable
                    key={size}
                    onPress={() => setTextSize(size)}
                    style={styles.stop}
                    hitSlop={6}
                    accessibilityRole="adjustable"
                    accessibilityLabel={`Text size ${size}`}
                    accessibilityState={{ selected: active }}
                  >
                    <View
                      style={[
                        active ? styles.knob : styles.dot,
                        { backgroundColor: passed ? colors.button : colors.badgeMuted },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>
            <Text style={[styles.bigA, { color: colors.textSecondary }]}>A</Text>
          </View>
          <Text style={[styles.sizeValue, { color: colors.primary }]}>{`${settings.textSize} pt`}</Text>
        </SettingsSection>

        <SettingsSection title="Color Theme">
          <View style={styles.themeRow}>
            {themeCard('light', 'Day')}
            {themeCard('dark', 'Night')}
          </View>
        </SettingsSection>

        <SettingsSection title="Accent Color">
          <View style={styles.accentRow}>
            {ACCENTS.map((a) => {
              const active = a.key === settings.accent;
              return (
                <Pressable
                  key={a.key}
                  onPress={() => setAccent(a.key)}
                  style={[styles.accent, { borderColor: active ? a.primary : 'transparent' }]}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={`${a.label} accent`}
                >
                  {/* Accents with gradient bubbles show that gradient. */}
                  <LinearGradient colors={(colors.mode === 'dark' ? a.gradientDark : a.gradientLight) ?? [a.primary, a.primary]} style={styles.accentFill}>
                    {active ? <Ionicons name="checkmark" size={20} color="#FFFFFF" /> : null}
                  </LinearGradient>
                </Pressable>
              );
            })}
          </View>
        </SettingsSection>
        <Text style={[styles.note, { color: colors.textSecondary }]}>
          Changes apply immediately to the preview and to every chat, and are saved on this device.
        </Text>
      </ScrollView>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  preview: { minHeight: 268, marginHorizontal: 12, marginBottom: 14, borderRadius: 18, overflow: 'hidden' },
  previewInner: { flex: 1, justifyContent: 'flex-end', paddingBottom: 10 },
  sizeRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10 },
  smallA: { fontSize: 13, width: 18 },
  bigA: { fontSize: 22, width: 22, textAlign: 'right' },
  track: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 8, height: 40 },
  trackLine: { position: 'absolute', left: 10, right: 10, height: 2 },
  stop: { width: 24, height: 40, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  knob: { width: 22, height: 22, borderRadius: 11, elevation: 2 },
  sizeValue: { textAlign: 'center', fontSize: 14, paddingBottom: 8 },
  themeRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 10, gap: 16 },
  themeCardWrap: { alignItems: 'center' },
  themeCard: { width: 104, height: 76, borderRadius: 16, borderWidth: 2, padding: 10, justifyContent: 'space-around' },
  miniBubble: { width: 56, height: 14, borderRadius: 7 },
  miniOut: { alignSelf: 'flex-end' },
  themeLabelRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 6 },
  themeLabel: { fontSize: 15 },
  accentRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  accent: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, padding: 3 },
  accentFill: { flex: 1, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  note: { fontSize: 13, paddingHorizontal: 20, lineHeight: 19 },
});
