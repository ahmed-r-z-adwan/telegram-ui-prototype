// Screen 14 — New Group: Select Members
import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { LinearTransition, ZoomIn, ZoomOut } from 'react-native-reanimated';

import Avatar from '../components/Avatar';
import CardRow from '../components/CardRow';
import ContactListItem from '../components/ContactListItem';
import EmptyState from '../components/EmptyState';
import FloatingActionButton from '../components/FloatingActionButton';
import { GlassScreen, useHeaderSpace } from '../components/Glass';
import KeyboardSpace from '../components/KeyboardSpace';
import ScreenHeader from '../components/ScreenHeader';
import SearchInput from '../components/SearchInput';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { findContact, fullName, sortedContacts } from '../utils/selectors';
import { glassScroll } from '../utils/stillness';

export default function SelectMembersScreen({ navigation }: ScreenProps<'SelectMembers'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const top = useHeaderSpace();

  const contacts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sortedContacts(data.contacts);
    return q ? list.filter((c) => fullName(c).toLowerCase().includes(q)) : list;
  }, [data.contacts, query]);

  const toggle = (id: string) =>
    setSelected((current) => (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]));

  return (
    <KeyboardSpace>
      <GlassScreen
        background={colors.sectionBackground}
        header={
          <ScreenHeader title="New Group" subtitle={selected.length === 0 ? 'up to 200,000 members' : `${selected.length} of 200,000 selected`} />
        }
        overlay={
          <FloatingActionButton
            icon="arrow-forward"
            label="Next"
            disabled={selected.length === 0}
            onPress={() => navigation.navigate('GroupDetails', { memberIds: selected })}
          />
        }
      >
        <FlatList
          {...glassScroll}
          data={contacts}
          keyExtractor={(c) => c.id}
          ListHeaderComponent={
            <>
              {/* Selected contacts as removable chips */}
              {selected.length > 0 ? (
                <View style={styles.chips}>
                  {selected.map((id) => {
                    const c = findContact(data, id);
                    if (!c) return null;
                    return (
                      <Animated.View key={id} entering={ZoomIn.duration(150)} exiting={ZoomOut.duration(120)} layout={LinearTransition.duration(160)}>
                        <Pressable
                          onPress={() => toggle(id)}
                          style={[styles.chip, { backgroundColor: colors.background }]}
                          accessibilityRole="button"
                          accessibilityLabel={`Remove ${fullName(c)}`}
                        >
                          <Avatar image={c.avatar} id={c.id} name={fullName(c)} size={30} />
                          <Text style={[styles.chipText, { color: colors.text }]}>{c.firstName}</Text>
                          <Ionicons name="close" size={15} color={colors.textSecondary} />
                        </Pressable>
                      </Animated.View>
                    );
                  })}
                </View>
              ) : null}
              <SearchInput value={query} onChangeText={setQuery} placeholder="Search contacts" onGrey />
            </>
          }
          renderItem={({ item, index }) => (
            <CardRow first={index === 0} last={index === contacts.length - 1}>
              <ContactListItem contact={item} selected={selected.includes(item.id)} onPress={() => toggle(item.id)} />
            </CardRow>
          )}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingTop: top, paddingBottom: 96 }}
          ListEmptyComponent={<EmptyState icon="person-outline" title="No contacts found" />}
        />
      </GlassScreen>
    </KeyboardSpace>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, paddingHorizontal: 12, paddingTop: 6, paddingBottom: 2 },
  chip: { flexDirection: 'row', alignItems: 'center', height: 34, borderRadius: 17, paddingLeft: 2, paddingRight: 10, gap: 6 },
  chipText: { fontSize: 14.5, fontWeight: '500' },
});
