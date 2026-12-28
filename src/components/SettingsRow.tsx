/**
 * Settings / info row inside a rounded card. Pressable only when onPress or a
 * switch is given, so plain information never looks like a dead button.
 */
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { GestureResponderEvent, Pressable, StyleProp, StyleSheet, Switch, Text, View, ViewStyle } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import Icon, { IconName } from './Icon';

/** Tile colours of Telegram's settings icons, lighter at the top. */
export const TILES = {
  blue: ['#3AAEF5', '#1C8DE8'],
  orange: ['#F7AE33', '#EE8F17'],
  green: ['#54CB45', '#36B22E'],
  red: ['#F56A6A', '#E54B4B'],
  purple: ['#B07BF2', '#9455E8'],
  teal: ['#4CC9D9', '#27A9C4'],
  indigo: ['#6C8CF5', '#4B69E8'],
} as const;

interface Props {
  title: string;
  /** Grey line under the title, e.g. "Mobile" under a phone number. */
  subtitle?: string;
  icon?: IconName;
  /** Puts the icon on a coloured rounded square, as in the settings list. */
  tile?: keyof typeof TILES;
  value?: string;
  onPress?: () => void;
  switchValue?: boolean;
  /** `at` is the touch position, used by the night mode animation. */
  onSwitchChange?: (value: boolean, at: { x: number; y: number }) => void;
  danger?: boolean;
}

export default function SettingsRow({ title, subtitle, icon, tile, value, onPress, switchValue, onSwitchChange, danger }: Props) {
  const { colors } = useAppearance();
  const hasSwitch = switchValue !== undefined && onSwitchChange !== undefined;
  const handlePress = hasSwitch
    ? (e: GestureResponderEvent) => onSwitchChange(!switchValue, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })
    : onPress;
  const titleColor = danger ? colors.danger : colors.text;

  const content = (
    <>
      {icon && tile ? (
        <LinearGradient colors={TILES[tile]} style={styles.tile}>
          <Icon name={icon} size={18} color="#FFFFFF" />
        </LinearGradient>
      ) : icon ? (
        <Icon name={icon} size={24} color={danger ? colors.danger : colors.textSecondary} style={styles.icon} />
      ) : null}
      <View style={styles.texts}>
        <Text style={[styles.title, { color: titleColor }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
      </View>
      {value ? <Text style={[styles.value, { color: colors.primary }]}>{value}</Text> : null}
      {hasSwitch ? (
        // The whole row is the control; the switch only shows the state.
        <View pointerEvents="none">
          <Switch value={switchValue} trackColor={{ true: colors.button, false: colors.badgeMuted }} thumbColor="#FFFFFF" />
        </View>
      ) : null}
    </>
  );

  if (!handlePress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={`${title}${subtitle ? `, ${subtitle}` : ''}`}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={handlePress}
      android_ripple={{ color: colors.ripple }}
      style={styles.row}
      accessibilityRole={hasSwitch ? 'switch' : 'button'}
      accessibilityState={hasSwitch ? { checked: switchValue } : undefined}
      accessibilityLabel={title}
    >
      {content}
    </Pressable>
  );
}

/** Rounded card with an optional title, floating on the grey screen. */
export function SettingsSection({ title, children, style }: { title?: string; children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useAppearance();
  return (
    <View style={[styles.section, { backgroundColor: colors.background }, style]}>
      {title ? <Text style={[styles.sectionTitle, { color: colors.primary }]}>{title}</Text> : null}
      {children}
    </View>
  );
}

export const CARD_MARGIN = 12;
export const CARD_RADIUS = 18;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 54, paddingHorizontal: 18, paddingVertical: 8 },
  icon: { marginRight: 22 },
  tile: { width: 29, height: 29, borderRadius: 9, marginRight: 18, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1 },
  title: { fontSize: 16 },
  subtitle: { fontSize: 13.5, marginTop: 2 },
  value: { fontSize: 15, marginLeft: 8 },
  section: { marginHorizontal: CARD_MARGIN, marginBottom: 14, borderRadius: CARD_RADIUS, paddingVertical: 4, overflow: 'hidden' },
  sectionTitle: { fontSize: 15, fontWeight: '600', paddingHorizontal: 18, paddingTop: 11, paddingBottom: 4 },
});
