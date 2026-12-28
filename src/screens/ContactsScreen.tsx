// Screen 06 — Contacts (alphabetical, searchable)
import React, { useMemo, useState } from 'react';
import { SectionList, StyleSheet, Text } from 'react-native';

import CardRow from '../components/CardRow';
import ContactListItem from '../components/ContactListItem';
import EmptyState from '../components/EmptyState';
import { GlassScreen, useHeaderSpace } from '../components/Glass';
import KeyboardSpace from '../components/KeyboardSpace';
import ScreenHeader from '../components/ScreenHeader';
import SearchInput from '../components/SearchInput';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useTabBarSpace } from '../context/TabBarContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { Contact } from '../models/types';
import type { TabScreenProps } from '../navigation/types';
import { fullName, sortedContacts } from '../utils/selectors';
import { glassScroll } from '../utils/stillness';

/** Groups sorted contacts into A, B, C... sections. */
export function alphabetSections(contacts: Contact[]) {
  const map = new Map<string, Contact[]>();
  sortedContacts(contacts).forEach((c) => {
    const letter = fullName(c).charAt(0).toUpperCase();
    map.set(letter, [...(map.get(letter) ?? []), c]);
  });
  return Array.from(map, ([title, data]) => ({ title, data }));
}

export default function ContactsScreen(_props: TabScreenProps<'Contacts'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { openContactChat } = useConversationNavigation();
  const [query, setQuery] = useState('');
  const top = useHeaderSpace();
  const bottom = useTabBarSpace() + 12;

  const sections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q ? data.contacts.filter((c) => fullName(c).toLowerCase().includes(q)) : data.contacts;
    return alphabetSections(filtered);
  }, [data.contacts, query]);

  return (
    <KeyboardSpace>
      <GlassScreen
        background={colors.sectionBackground}
        header={<ScreenHeader title="Contacts" subtitle={`${data.contacts.length} contacts`} showBack={false} />}
      >
        <SectionList
          {...glassScroll}
          sections={sections}
          keyExtractor={(c) => c.id}
          contentContainerStyle={{ paddingTop: top, paddingBottom: bottom }}
          ListHeaderComponent={
            <>
              <SearchInput value={query} onChangeText={setQuery} placeholder="Search contacts" onGrey />
              {sections.length > 0 ? <CardRow first>{null}</CardRow> : null}
            </>
          }
          ListFooterComponent={sections.length > 0 ? <CardRow last>{null}</CardRow> : undefined}
          renderSectionHeader={({ section }) => (
            <CardRow>
              <Text style={[styles.letter, { color: colors.primary }]}>{section.title}</Text>
            </CardRow>
          )}
          renderItem={({ item }) => (
            <CardRow>
              <ContactListItem contact={item} onPress={() => openContactChat(item.id)} />
            </CardRow>
          )}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          ListEmptyComponent={<EmptyState icon="person-outline" title="No contacts found" message="Try a different name." />}
        />
      </GlassScreen>
    </KeyboardSpace>
  );
}

const styles = StyleSheet.create({
  letter: { fontSize: 15, fontWeight: '600', paddingHorizontal: 18, paddingTop: 6, paddingBottom: 2 },
});
