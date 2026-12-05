// Screen 09 — Contact Profile
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import ProfileHeader from '../components/ProfileHeader';
import ScreenHeader from '../components/ScreenHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { ScreenProps } from '../navigation/types';
import { findContact, findConversation, fullName, privateChatId } from '../utils/selectors';

export default function ContactProfileScreen({ navigation, route }: ScreenProps<'ContactProfile'>) {
  const { contactId } = route.params;
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const { returnTo } = useConversationNavigation();
  const contact = findContact(data, contactId);

  if (!contact) {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Profile" />
        <EmptyState icon="person-outline" title="Contact not found" />
      </View>
    );
  }

  const chatId = privateChatId(contact.id);
  const chat = findConversation(data, chatId);
  const mediaCount = data.media.filter((m) => m.conversationId === chatId).length;
  const fileCount = data.files.filter((f) => f.conversationId === chatId).length;
  const linkCount = data.links.filter((l) => l.conversationId === chatId).length;

  const openChat = () => {
    dispatch({ type: 'ENSURE_PRIVATE_CHAT', contactId: contact.id, date: timestamp() });
    returnTo('PrivateChat', chatId);
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.sectionBackground }]}>
      <ProfileHeader
        id={contact.id}
        name={fullName(contact)}
        status={contact.status}
        image={contact.avatar}
        fab={{ icon: 'chatbubble', label: 'Send message', onPress: openChat }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsSection title="Info">
          <SettingsRow title={contact.phone} subtitle="Mobile" />
          <SettingsRow title={`@${contact.username}`} subtitle="Username" />
          {contact.bio ? <SettingsRow title={contact.bio} subtitle="Bio" /> : null}
        </SettingsSection>
        <SettingsSection>
          <SettingsRow
            icon="notifications-outline"
            title="Notifications"
            subtitle={chat?.muted ? 'Off' : 'On'}
            switchValue={!(chat?.muted ?? false)}
            onSwitchChange={() => {
              dispatch({ type: 'ENSURE_PRIVATE_CHAT', contactId: contact.id, date: timestamp() });
              dispatch({ type: 'TOGGLE_MUTE', conversationId: chatId });
            }}
          />
          <SettingsRow
            icon="images-outline"
            title="Shared Media"
            value={`${mediaCount + fileCount + linkCount}`}
            onPress={() => navigation.navigate('SharedMedia', { conversationId: chatId })}
            showChevron
          />
          <SettingsRow icon="chatbubble-outline" title="Send Message" onPress={openChat} />
        </SettingsSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: 10, paddingBottom: 32 },
});
