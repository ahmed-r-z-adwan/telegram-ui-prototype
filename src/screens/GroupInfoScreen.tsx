// Screen 13 — Group Information
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import ContactListItem from '../components/ContactListItem';
import EmptyState from '../components/EmptyState';
import ProfileHeader from '../components/ProfileHeader';
import ScreenHeader from '../components/ScreenHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { Contact } from '../models/types';
import type { ScreenProps } from '../navigation/types';
import { plural } from '../utils/format';
import { findContact, findConversation, sortedContacts } from '../utils/selectors';

export default function GroupInfoScreen({ navigation, route }: ScreenProps<'GroupInfo'>) {
  const { conversationId } = route.params;
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const { openContactChat, returnTo } = useConversationNavigation();
  const group = findConversation(data, conversationId);

  if (!group || group.kind !== 'group') {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Group Info" />
        <EmptyState icon="alert-circle-outline" title="Group not found" />
      </View>
    );
  }

  const members = sortedContacts(
    group.memberIds.map((id) => findContact(data, id)).filter((c): c is Contact => !!c),
  );
  const memberCount = members.length + 1; // + current user
  const roleOf = (id: string) => (group.ownerId === id ? 'owner' : group.adminIds.includes(id) ? 'admin' : undefined);
  const mediaTotal =
    data.media.filter((m) => m.conversationId === group.id).length +
    data.files.filter((f) => f.conversationId === group.id).length +
    data.links.filter((l) => l.conversationId === group.id).length;

  // The current user shown as a contact-like row.
  const meAsContact: Contact = { ...data.me, status: 'online', isOnline: true, firstName: data.me.firstName, lastName: `${data.me.lastName} (you)` };

  return (
    <View style={[styles.flex, { backgroundColor: colors.sectionBackground }]}>
      <ProfileHeader
        id={group.id}
        name={group.title}
        status={plural(memberCount, 'member', 'members')}
        image={group.avatar}
        fab={{ icon: 'chatbubble', label: 'Open group chat', onPress: () => returnTo('GroupChat', group.id) }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsSection title="Info">
          <SettingsRow title={group.description || 'No description yet'} subtitle="Description" />
        </SettingsSection>
        <SettingsSection>
          <SettingsRow
            icon="notifications-outline"
            title="Notifications"
            subtitle={group.muted ? 'Off' : 'On'}
            switchValue={!group.muted}
            onSwitchChange={() => dispatch({ type: 'TOGGLE_MUTE', conversationId: group.id })}
          />
          <SettingsRow
            icon="images-outline"
            title="Shared Media"
            value={`${mediaTotal}`}
            onPress={() => navigation.navigate('SharedMedia', { conversationId: group.id })}
            showChevron
          />
        </SettingsSection>
        <SettingsSection title={plural(memberCount, 'member', 'members')}>
          <ContactListItem contact={meAsContact} rightLabel={roleOf('me')} onPress={() => navigation.navigate('Settings')} />
          {members.map((m) => (
            <ContactListItem key={m.id} contact={m} rightLabel={roleOf(m.id)} onPress={() => openContactChat(m.id)} />
          ))}
        </SettingsSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: 10, paddingBottom: 32 },
});
