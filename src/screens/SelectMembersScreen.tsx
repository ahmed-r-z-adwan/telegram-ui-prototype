// Screen 14 — New Group: Select Members
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ContactListItem from '../components/ContactListItem';
import EmptyState from '../components/EmptyState';
import FloatingActionButton from '../components/FloatingActionButton';
import ScreenHeader from '../components/ScreenHeader';
import SearchInput from '../components/SearchInput';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { findContact, fullName, sortedContacts } from '../utils/selectors';

export default function SelectMembersScreen({ navigation }: ScreenProps<'SelectMembers'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);

  const contacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sortedContacts(data.contacts);
    return q ? list.filter((c) => fullName(c).toLowerCase().includes(q)) : list;
  }, [data.contacts, query]);

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title="New Group" subtitle={selected.length === 0 ? 'up to 200,000 members' : `${selected.length} of 200,000 selected`} />

      {/* Selected contacts as removable chips */}
      {selected.length > 0 ? (
        <ScrollView horizontal style={styles.chips} contentContainerStyle={styles.chipsContent} showsHorizontalScrollIndicator={false}>
          {selected.map((id) => {
            const c = findContact(data, id);
            if (!c) return null;
            return (
              <Pressable
                key={id}
                onPress={() => toggle(id)}
                style={[styles.chip, { backgroundColor: colors.primary }]}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${fullName(c)}`}
              >
                <Text style={styles.chipText}>{`${c.firstName} ✕`}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}

      <FlatList
        data={contacts}
        keyExtractor={(c) => c.id}
        ListHeaderComponent={<SearchInput value={query} onChangeText={setQuery} placeholder="Search contacts" />}
        renderItem={({ item }) => (
          <ContactListItem contact={item} selected={selected.includes(item.id)} onPress={() => toggle(item.id)} />
        )}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState icon="person-outline" title="No contacts found" />}
      />

      <FloatingActionButton
        icon="arrow-forward"
        label="Next"
        disabled={selected.length === 0}
        onPress={() => navigation.navigate('GroupDetails', { memberIds: selected })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  chips: { flexGrow: 0, flexShrink: 0 },
  chipsContent: { paddingHorizontal: 12, paddingTop: 10, paddingBottom: 2, gap: 8 },
  chip: { borderRadius: 16, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center' },
  chipText: { color: '#FFFFFF', fontSize: 14, fontWeight: '500' },
  list: { paddingBottom: 96 },
});
