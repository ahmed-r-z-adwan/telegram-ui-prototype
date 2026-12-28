// Screen 09 — Contact Profile
import * as Clipboard from 'expo-clipboard';
import React from 'react';

import EmptyState from '../components/EmptyState';
import MediaPreview from '../components/MediaPreview';
import ProfileHeader from '../components/ProfileHeader';
import { GlassScreen } from '../components/Glass';
import ScreenHeader from '../components/ScreenHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useChatMenu } from '../hooks/useChatMenu';
import { useConversationNavigation } from '../hooks/useConversationNavigation';
import type { ScreenProps } from '../navigation/types';
import { findContact, findConversation, fullName, privateChatId } from '../utils/selectors';

export default function ContactProfileScreen({ navigation, route }: ScreenProps<'ContactProfile'>) {
  const { contactId } = route.params;
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const { returnTo } = useConversationNavigation();
  const contact = findContact(data, contactId);
  const chat = findConversation(data, privateChatId(contactId));
  const menu = useChatMenu(chat);

  if (!contact) {
    return (
      <GlassScreen background={colors.sectionBackground} header={<ScreenHeader title="Profile" />}>
        <EmptyState icon="person-outline" title="Contact not found" />
      </GlassScreen>
    );
  }

  const chatId = privateChatId(contact.id);
  const openChat = () => {
    dispatch({ type: 'ENSURE_PRIVATE_CHAT', contactId: contact.id, date: timestamp() });
    returnTo('PrivateChat', chatId);
  };

  const toggleMute = () => {
    dispatch({ type: 'ENSURE_PRIVATE_CHAT', contactId: contact.id, date: timestamp() });
    dispatch({ type: 'TOGGLE_MUTE', conversationId: chatId });
  };

  return (
    <ProfileHeader
      id={contact.id}
      name={fullName(contact)}
      status={contact.status}
      image={contact.avatar}
      menu={menu}
      actions={[
        { icon: 'chatbubble', label: 'Message', onPress: openChat },
        chat?.muted
          ? { icon: 'notifications-off', label: 'Unmute', onPress: toggleMute }
          : { icon: 'notifications', label: 'Mute', onPress: toggleMute },
        { icon: 'images', label: 'Media', onPress: () => navigation.navigate('SharedMedia', { conversationId: chatId }) },
        { icon: 'mci:link-variant', label: 'Copy Link', onPress: () => void Clipboard.setStringAsync(`t.me/${contact.username}`) },
      ]}
    >
      <SettingsSection>
        <SettingsRow title={contact.phone} subtitle="Mobile" />
        {contact.bio ? <SettingsRow title={contact.bio} subtitle="Bio" /> : null}
        <SettingsRow title={`@${contact.username}`} subtitle="Username" />
      </SettingsSection>
      <MediaPreview conversationId={chatId} />
    </ProfileHeader>
  );
}
