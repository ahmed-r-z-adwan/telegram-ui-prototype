// Screen 13 — Group Information
import React from 'react';

import ContactListItem from '../components/ContactListItem';
import EmptyState from '../components/EmptyState';
import MediaPreview from '../components/MediaPreview';
import ProfileHeader from '../components/ProfileHeader';
import { GlassScreen } from '../components/Glass';
import ScreenHeader from '../components/ScreenHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useChatMenu } from '../hooks/useChatMenu';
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
  const menu = useChatMenu(group);

  if (!group || group.kind !== 'group') {
    return (
      <GlassScreen background={colors.sectionBackground} header={<ScreenHeader title="Group Info" />}>
        <EmptyState icon="alert-circle-outline" title="Group not found" />
      </GlassScreen>
    );
  }

  const members = sortedContacts(
    group.memberIds.map((id) => findContact(data, id)).filter((c): c is Contact => !!c),
  );
  const memberCount = members.length + 1; // + current user
  const roleOf = (id: string) => (group.ownerId === id ? 'owner' : group.adminIds.includes(id) ? 'admin' : undefined);
  const leave = menu.find((item) => item.danger);
  const toggleMute = () => dispatch({ type: 'TOGGLE_MUTE', conversationId: group.id });

  // The current user shown as a contact-like row.
  const meAsContact: Contact = { ...data.me, status: 'online', isOnline: true, firstName: data.me.firstName, lastName: `${data.me.lastName} (you)` };

  return (
    <ProfileHeader
      id={group.id}
      name={group.title}
      status={plural(memberCount, 'member', 'members')}
      image={group.avatar}
      menu={menu}
      actions={[
        { icon: 'chatbubble', label: 'Message', onPress: () => returnTo('GroupChat', group.id) },
        group.muted
          ? { icon: 'notifications-off', label: 'Unmute', onPress: toggleMute }
          : { icon: 'notifications', label: 'Mute', onPress: toggleMute },
        { icon: 'images', label: 'Media', onPress: () => navigation.navigate('SharedMedia', { conversationId: group.id }) },
        ...(leave ? [{ icon: 'exit-outline' as const, label: 'Leave', onPress: leave.onPress }] : []),
      ]}
    >
      <SettingsSection>
        <SettingsRow title={group.description || 'No description yet'} subtitle="Description" />
      </SettingsSection>
      <SettingsSection title={plural(memberCount, 'member', 'members')}>
        <ContactListItem contact={meAsContact} rightLabel={roleOf('me')} onPress={() => navigation.popTo('Main', { screen: 'MyProfile' })} />
        {members.map((m) => (
          <ContactListItem key={m.id} contact={m} rightLabel={roleOf(m.id)} onPress={() => openContactChat(m.id)} />
        ))}
      </SettingsSection>
      <MediaPreview conversationId={group.id} />
    </ProfileHeader>
  );
}
