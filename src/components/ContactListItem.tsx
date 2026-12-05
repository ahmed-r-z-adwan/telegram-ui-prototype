import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import type { Contact } from '../models/types';
import { fullName } from '../utils/selectors';
import Avatar from './Avatar';

interface Props {
  contact: Contact;
  /** Omit for a read-only row (no ripple, not focusable as a button). */
  onPress?: () => void;
  /** When defined, shows a Telegram-style round check over the avatar. */
  selected?: boolean;
  /** Text on the right, e.g. "admin". */
  rightLabel?: string;
}

export default function ContactListItem({ contact, onPress, selected, rightLabel }: Props) {
  const { colors } = useAppearance();
  const name = fullName(contact);
  const renderContent = () => (
    <>
      <View style={styles.avatar}>
        <Avatar image={contact.avatar} id={contact.id} name={name} size={46} />
        {selected ? (
          <View style={[styles.check, { backgroundColor: colors.primary, borderColor: colors.background }]}>
            <Ionicons name="checkmark" size={13} color="#FFFFFF" />
          </View>
        ) : null}
      </View>
      <View style={styles.texts}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {name}
        </Text>
        <Text style={[styles.status, { color: contact.isOnline ? colors.online : colors.textSecondary }]} numberOfLines={1}>
          {contact.status}
        </Text>
      </View>
      {rightLabel ? <Text style={[styles.right, { color: colors.primary }]}>{rightLabel}</Text> : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.row} accessible accessibilityLabel={`${name}, ${contact.status}`}>
        {renderContent()}
      </View>
    );
  }
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: colors.ripple }}
      style={styles.row}
      accessibilityRole={selected === undefined ? 'button' : 'checkbox'}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      accessibilityLabel={name}
    >
      {renderContent()}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 64, paddingHorizontal: 16 },
  avatar: { marginRight: 16 },
  check: {
    position: 'absolute',
    right: -3,
    bottom: -3,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  name: { fontSize: 16, fontWeight: '500' },
  status: { fontSize: 14, marginTop: 2 },
  right: { fontSize: 14, marginLeft: 8 },
});
