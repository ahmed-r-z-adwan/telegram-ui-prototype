// Screen 15 — New Group: Group Details (name + members summary + create)
import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import CardRow from '../components/CardRow';
import ContactListItem from '../components/ContactListItem';
import FloatingActionButton from '../components/FloatingActionButton';
import { GlassScreen, useHeaderSpace } from '../components/Glass';
import KeyboardSpace from '../components/KeyboardSpace';
import ScreenHeader from '../components/ScreenHeader';
import { SettingsSection } from '../components/SettingsRow';
import { makeId, timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { Contact } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { plural } from '../utils/format';
import { findContact } from '../utils/selectors';
import { MAX_TITLE_LENGTH, validateTitle } from '../utils/validation';
import { glassScroll } from '../utils/stillness';

export default function GroupDetailsScreen({ navigation, route }: ScreenProps<'GroupDetails'>) {
  const { memberIds } = route.params;
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const top = useHeaderSpace(4);

  const members = memberIds.map((id) => findContact(data, id)).filter((c): c is Contact => !!c);

  const created = useRef(false);
  const create = () => {
    const problem = validateTitle(name, 'group');
    setError(problem);
    if (problem || created.current) return;
    created.current = true; // a quick second tap must not create it again
    const id = makeId('g');
    dispatch({ type: 'CREATE_GROUP', id, title: name, memberIds, date: timestamp() });
    // Chat List underneath, new group on top (Back returns to the list).
    navigation.reset({ index: 1, routes: [{ name: 'Main' }, { name: 'GroupChat', params: { conversationId: id } }] });
  };

  return (
    <KeyboardSpace>
      <GlassScreen
        background={colors.sectionBackground}
        header={<ScreenHeader title="New Group" />}
        overlay={<FloatingActionButton icon="checkmark" label="Create group" onPress={create} />}
      >
        <FlatList
          {...glassScroll}
          data={members}
          keyExtractor={(c) => c.id}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingTop: top, paddingBottom: 96 }}
          ListHeaderComponent={
            <>
              <SettingsSection>
                <View style={styles.top}>
                  <View style={[styles.photo, { backgroundColor: colors.button }]} accessibilityLabel="Group photo placeholder">
                    <Ionicons name="camera" size={26} color="#FFFFFF" />
                  </View>
                  <TextInput
                    value={name}
                    onChangeText={(t) => {
                      setName(t);
                      setError(null);
                    }}
                    placeholder="Enter group name"
                    placeholderTextColor={colors.textSecondary}
                    cursorColor={colors.primary}
                    maxLength={MAX_TITLE_LENGTH}
                    autoFocus
                    style={[styles.input, { color: colors.text }]}
                    accessibilityLabel="Group name"
                    onSubmitEditing={create}
                  />
                </View>
              </SettingsSection>
              {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
              <Text style={[styles.section, { color: colors.textSecondary }]}>{plural(members.length, 'member', 'members')}</Text>
            </>
          }
          renderItem={({ item, index }) => (
            <CardRow first={index === 0} last={index === members.length - 1}>
              <ContactListItem contact={item} />
            </CardRow>
          )}
        />
      </GlassScreen>
    </KeyboardSpace>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  photo: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  input: { flex: 1, fontSize: 18, paddingVertical: 10 },
  error: { fontSize: 14, marginHorizontal: 30, marginTop: -6, marginBottom: 10 },
  section: { fontSize: 14, paddingHorizontal: 30, paddingBottom: 8 },
});
