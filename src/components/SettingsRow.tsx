/**
 * Settings / info row. Pressable only when onPress or a switch is given,
 * so non-interactive information never looks like a dead button.
 */
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { GestureResponderEvent, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';

interface Props {
  title: string;
  /** Grey line under the title, e.g. "Mobile" under a phone number. */
  subtitle?: string;
  icon?: React.ComponentProps<typeof Ionicons>['name'];
  value?: string;
  onPress?: () => void;
  switchValue?: boolean;
  /** `at` is the touch position, used by the night mode animation. */
  onSwitchChange?: (value: boolean, at: { x: number; y: number }) => void;
  danger?: boolean;
  showChevron?: boolean;
}

export default function SettingsRow({ title, subtitle, icon, value, onPress, switchValue, onSwitchChange, danger, showChevron }: Props) {
  const { colors } = useAppearance();
  const hasSwitch = switchValue !== undefined && onSwitchChange !== undefined;
  const handlePress = hasSwitch
    ? (e: GestureResponderEvent) => onSwitchChange(!switchValue, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })
    : onPress;
  const titleColor = danger ? colors.danger : colors.text;

  const content = (
    <>
      {icon ? <Ionicons name={icon} size={24} color={danger ? colors.danger : colors.textSecondary} style={styles.icon} /> : null}
      <View style={styles.texts}>
        <Text style={[styles.title, { color: titleColor }]}>{title}</Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
      </View>
      {value ? <Text style={[styles.value, { color: colors.primary }]}>{value}</Text> : null}
      {hasSwitch ? (
        // The whole row is the control; the switch only shows the state.
        <View pointerEvents="none">
          <Switch value={switchValue} trackColor={{ true: colors.primary, false: colors.badgeMuted }} thumbColor="#FFFFFF" />
        </View>
      ) : null}
      {showChevron ? <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} /> : null}
    </>
  );

  if (!handlePress) {
    return (
      <View style={[styles.row, { backgroundColor: colors.background }]} accessible accessibilityLabel={`${title}${subtitle ? `, ${subtitle}` : ''}`}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      onPress={handlePress}
      android_ripple={{ color: colors.ripple }}
      style={[styles.row, { backgroundColor: colors.background }]}
      accessibilityRole={hasSwitch ? 'switch' : 'button'}
      accessibilityState={hasSwitch ? { checked: switchValue } : undefined}
      accessibilityLabel={title}
    >
      {content}
    </Pressable>
  );
}

/** Section title + white block of rows + grey gap, as in Telegram settings. */
export function SettingsSection({ title, children }: { title?: string; children: React.ReactNode }) {
  const { colors } = useAppearance();
  return (
    <View style={[styles.section, { backgroundColor: colors.background }]}>
      {title ? <Text style={[styles.sectionTitle, { color: colors.primary }]}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 20, paddingVertical: 8 },
  icon: { marginRight: 28 },
  texts: { flex: 1 },
  title: { fontSize: 16 },
  subtitle: { fontSize: 13, marginTop: 2 },
  value: { fontSize: 15, marginLeft: 8 },
  section: { marginBottom: 10, paddingVertical: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '500', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
});
