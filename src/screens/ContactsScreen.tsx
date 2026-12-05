// Screen 06 — Contacts (alphabetical, searchable)
import React, { useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text, View } from 'react-native';

import ContactListItem from '../components/ContactListItem';
import EmptyState from '../components/EmptyState';
import ScreenHeader from '../components/ScreenHeader';
import SearchInput from '../components/SearchInput';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { Contact } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { fullName, sortedContacts } from '../utils/selectors';

/** Groups sorted contacts into A, B, C... sections. */
export function alphabetSections(contacts: Contact[]) {
  const map = new Map<string, Contact[]>();
  sortedContacts(contacts).forEach((c) => {
    const letter = fullName(c).charAt(0).toUpperCase();
    map.set(letter, [...(map.get(letter) ?? []), c]);
  });
  return Array.from(map, ([title, data]) => ({ title, data }));
}

export default function ContactsScreen(_props: ScreenProps<'Contacts'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { openContactChat } = useConversationNavigation();
  const [query, setQuery] = useState('');

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? data.contacts.filter((c) => fullName(c).toLowerCase().includes(q)) : data.contacts;
    return alphabetSections(filtered);
  }, [data.contacts, query]);

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Contacts" subtitle={`${data.contacts.length} contacts`} />
      <SectionList
        sections={sections}
        keyExtractor={(c) => c.id}
        ListHeaderComponent={<SearchInput value={query} onChangeText={setQuery} placeholder="Search contacts" />}
        renderSectionHeader={({ section }) => (
          <Text style={[styles.letter, { color: colors.primary }]}>{section.title}</Text>
        )}
        renderItem={({ item }) => <ContactListItem contact={item} onPress={() => openContactChat(item.id)} />}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={<EmptyState icon="person-outline" title="No contacts found" message="Try a different name." />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  letter: { fontSize: 15, fontWeight: '500', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 2 },
});
