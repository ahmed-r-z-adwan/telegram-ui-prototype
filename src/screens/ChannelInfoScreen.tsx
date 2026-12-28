// Screen 17 — Channel Information
import * as Clipboard from 'expo-clipboard';
import React from 'react';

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
import type { ScreenProps } from '../navigation/types';
import { formatThousands, plural } from '../utils/format';
import { findConversation } from '../utils/selectors';

export default function ChannelInfoScreen({ navigation, route }: ScreenProps<'ChannelInfo'>) {
  const { conversationId } = route.params;
  const { data, dispatch } = useAppData();
  const { colors } = useAppearance();
  const { returnTo } = useConversationNavigation();
  const channel = findConversation(data, conversationId);
  const menu = useChatMenu(channel);

  if (!channel || channel.kind !== 'channel') {
    return (
      <GlassScreen background={colors.sectionBackground} header={<ScreenHeader title="Channel Info" />}>
        <EmptyState icon="alert-circle-outline" title="Channel not found" />
      </GlassScreen>
    );
  }

  const leave = menu.find((item) => item.danger);
  const toggleMute = () => dispatch({ type: 'TOGGLE_MUTE', conversationId: channel.id });

  return (
    <ProfileHeader
      id={channel.id}
      name={channel.title}
      status={plural(channel.subscriberCount, 'subscriber', 'subscribers')}
      image={channel.avatar}
      menu={menu}
      actions={[
        { icon: 'megaphone', label: 'Open Feed', onPress: () => returnTo('ChannelFeed', channel.id) },
        channel.muted
          ? { icon: 'notifications-off', label: 'Unmute', onPress: toggleMute }
          : { icon: 'notifications', label: 'Mute', onPress: toggleMute },
        { icon: 'images', label: 'Media', onPress: () => navigation.navigate('SharedMedia', { conversationId: channel.id }) },
        ...(leave ? [{ icon: 'exit-outline' as const, label: 'Leave', onPress: leave.onPress }] : []),
      ]}
    >
      <SettingsSection>
        <SettingsRow title={channel.description || 'No description'} subtitle="Description" />
        <SettingsRow
          title={`t.me/${channel.username}`}
          subtitle="Link (sample, not a real channel)"
          onPress={() => void Clipboard.setStringAsync(`t.me/${channel.username}`)}
        />
        <SettingsRow title={formatThousands(channel.subscriberCount)} subtitle="Subscribers" />
      </SettingsSection>
      <MediaPreview conversationId={channel.id} />
    </ProfileHeader>
  );
}
