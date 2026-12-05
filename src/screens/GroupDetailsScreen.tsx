// Screen 15 — New Group: Group Details (name + members summary + create)
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import ContactListItem from '../components/ContactListItem';
import FloatingActionButton from '../components/FloatingActionButton';
import ScreenHeader from '../components/ScreenHeader';
import { makeId, timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { Contact } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { plural } from '../utils/format';
import { findContact } from '../utils/selectors';
import { MAX_TITLE_LENGTH, validateTitle } from '../utils/validation';

export default function GroupDetailsScreen({ navigation, route }: ScreenProps<'GroupDetails'>) {
  const { memberIds } = route.params;
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const members = memberIds.map((id) => findContact(data, id)).filter((c): c is Contact => !!c);

  const create = () => {
    const problem = validateTitle(name, 'group');
    setError(problem);
    if (problem) return;
    const id = makeId('g');
    dispatch({ type: 'CREATE_GROUP', id, title: name, memberIds, date: timestamp() });
    // Chat List underneath, new group on top (Back returns to the list).
    navigation.reset({ index: 1, routes: [{ name: 'ChatList' }, { name: 'GroupChat', params: { conversationId: id } }] });
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title="New Group" />
      <View style={styles.top}>
        <View style={[styles.photo, { backgroundColor: colors.primary }]} accessibilityLabel="Group photo placeholder">
          <Ionicons name="camera" size={28} color="#FFFFFF" />
        </View>
        <View style={styles.flex}>
          <TextInput
            value={name}
            onChangeText={(t) => {
              setName(t);
              setError(null);
            }}
            placeholder="Enter group name"
            placeholderTextColor={colors.textSecondary}
            maxLength={MAX_TITLE_LENGTH}
            autoFocus
            style={[styles.input, { color: colors.text, borderBottomColor: error ? colors.danger : colors.primary }]}
            accessibilityLabel="Group name"
            onSubmitEditing={create}
          />
          {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
        </View>
      </View>
      <Text style={[styles.section, { color: colors.primary }]}>{plural(members.length, 'member', 'members')}</Text>
      <FlatList
        data={members}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => <ContactListItem contact={item} />}
        contentContainerStyle={styles.list}
      />
      <FloatingActionButton icon="checkmark" label="Create group" onPress={create} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  photo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginRight: 18 },
  input: { fontSize: 18, borderBottomWidth: 2, paddingVertical: 8 },
  error: { fontSize: 13, marginTop: 6 },
  section: { fontSize: 15, fontWeight: '600', paddingHorizontal: 20, paddingVertical: 8 },
  list: { paddingBottom: 96 },
});
