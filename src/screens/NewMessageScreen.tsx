// Screen 07 — New Message (New Group, New Channel, contact list)
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import ContactListItem from '../components/ContactListItem';
import ScreenHeader from '../components/ScreenHeader';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { ScreenProps } from '../navigation/types';
import { sortedContacts } from '../utils/selectors';

export default function NewMessageScreen({ navigation }: ScreenProps<'NewMessage'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { openContactChat } = useConversationNavigation();
  const contacts = useMemo(() => sortedContacts(data.contacts), [data.contacts]);

  const actionRow = (icon: React.ComponentProps<typeof Ionicons>['name'], label: string, onPress: () => void) => (
    <Pressable onPress={onPress} android_ripple={{ color: colors.ripple }} style={styles.action} accessibilityRole="button">
      <Ionicons name={icon} size={24} color={colors.textSecondary} style={styles.actionIcon} />
      <Text style={[styles.actionText, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title="New Message" />
      <FlatList
        data={contacts}
        keyExtractor={(c) => c.id}
        ListHeaderComponent={
          <View>
            {actionRow('people-outline', 'New Group', () => navigation.navigate('SelectMembers'))}
            {actionRow('megaphone-outline', 'New Channel', () => navigation.navigate('NewChannel'))}
            <Text style={[styles.sectionTitle, { color: colors.textSecondary, backgroundColor: colors.sectionBackground }]}>
              Sorted by name
            </Text>
          </View>
        }
        renderItem={({ item }) => <ContactListItem contact={item} onPress={() => openContactChat(item.id)} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  action: { flexDirection: 'row', alignItems: 'center', height: 52, paddingHorizontal: 20 },
  actionIcon: { marginRight: 30 },
  actionText: { fontSize: 16 },
  sectionTitle: { fontSize: 14, paddingHorizontal: 20, paddingVertical: 8, marginTop: 4 },
});
