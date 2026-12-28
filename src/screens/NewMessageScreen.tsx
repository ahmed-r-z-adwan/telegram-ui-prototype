// Screen 07 — New Message (New Group, New Channel, contact list)
import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CardRow from '../components/CardRow';
import ContactListItem from '../components/ContactListItem';
import { GlassScreen, useHeaderSpace } from '../components/Glass';
import ScreenHeader from '../components/ScreenHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { ScreenProps } from '../navigation/types';
import { sortedContacts } from '../utils/selectors';
import { glassScroll } from '../utils/stillness';

export default function NewMessageScreen({ navigation }: ScreenProps<'NewMessage'>) {
  const { data } = useAppData();
  const { colors } = useAppearance();
  const { openContactChat } = useConversationNavigation();
  const contacts = useMemo(() => sortedContacts(data.contacts), [data.contacts]);
  const space = { paddingTop: useHeaderSpace(4), paddingBottom: useSafeAreaInsets().bottom + 16 };

  return (
    <GlassScreen background={colors.sectionBackground} header={<ScreenHeader title="New Message" />}>
      <FlatList
        {...glassScroll}
        data={contacts}
        keyExtractor={(c) => c.id}
        contentContainerStyle={space}
        ListHeaderComponent={
          <View>
            <SettingsSection>
              <SettingsRow tile="blue" icon="people" title="New Group" onPress={() => navigation.navigate('SelectMembers')} />
              <SettingsRow tile="orange" icon="megaphone" title="New Channel" onPress={() => navigation.navigate('NewChannel')} />
            </SettingsSection>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>Sorted by name</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <CardRow first={index === 0} last={index === contacts.length - 1}>
            <ContactListItem contact={item} onPress={() => openContactChat(item.id)} />
          </CardRow>
        )}
      />
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { fontSize: 14, paddingHorizontal: 30, paddingBottom: 8 },
});
