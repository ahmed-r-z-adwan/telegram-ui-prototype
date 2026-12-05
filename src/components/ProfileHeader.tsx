/**
 * Large coloured header used by Contact Profile, Group Information,
 * Channel Information and Settings: back arrow, big avatar, name, status.
 */
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import Avatar from './Avatar';

interface Props {
  id: string;
  name: string;
  status: string;
  image?: string;
  /** Floating round action on the header edge (e.g. "Send Message"). */
  fab?: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; onPress: () => void };
}

export default function ProfileHeader({ id, name, status, image, fab }: Props) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors } = useAppearance();
  return (
    <View style={[styles.container, { backgroundColor: colors.profileHeader, paddingTop: insets.top }]}>
      <Pressable
        onPress={() => navigation.canGoBack() && navigation.goBack()}
        style={styles.back}
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={8}
      >
        <Ionicons name="arrow-back" size={24} color={colors.headerText} />
      </Pressable>
      <View style={styles.info}>
        <Avatar image={image} id={id} name={name} size={64} />
        <View style={styles.texts}>
          <Text style={[styles.name, { color: colors.headerText }]} numberOfLines={2}>
            {name}
          </Text>
          <Text style={[styles.status, { color: colors.headerSubtext }]} numberOfLines={1}>
            {status}
          </Text>
        </View>
      </View>
      {fab ? (
        <Pressable
          onPress={fab.onPress}
          style={[styles.fab, { backgroundColor: colors.mode === 'dark' ? colors.primary : '#FFFFFF' }]}
          accessibilityRole="button"
          accessibilityLabel={fab.label}
        >
          <Ionicons name={fab.icon} size={24} color={colors.mode === 'dark' ? '#FFFFFF' : colors.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: 20, elevation: 2, zIndex: 2 },
  back: { width: 48, height: 56, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  info: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20 },
  texts: { flex: 1, marginLeft: 18 },
  name: { fontSize: 20, fontWeight: '500' },
  status: { fontSize: 14, marginTop: 3 },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: -28,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
