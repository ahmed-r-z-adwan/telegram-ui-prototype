// Screen 17 — Channel Information
import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import EmptyState from '../components/EmptyState';
import ProfileHeader from '../components/ProfileHeader';
import ScreenHeader from '../components/ScreenHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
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

  if (!channel || channel.kind !== 'channel') {
    return (
      <View style={[styles.flex, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Channel Info" />
        <EmptyState icon="alert-circle-outline" title="Channel not found" />
      </View>
    );
  }

  const mediaCount = data.media.filter((m) => m.conversationId === channel.id).length;

  return (
    <View style={[styles.flex, { backgroundColor: colors.sectionBackground }]}>
      <ProfileHeader
        id={channel.id}
        name={channel.title}
        status={plural(channel.subscriberCount, 'subscriber', 'subscribers')}
        image={channel.avatar}
        fab={{ icon: 'megaphone', label: 'Open channel feed', onPress: () => returnTo('ChannelFeed', channel.id) }}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsSection title="Info">
          <SettingsRow title={channel.description || 'No description'} subtitle="Description" />
          <SettingsRow title={`t.me/${channel.username}`} subtitle="Link (sample, not a real channel)" />
          <SettingsRow title={formatThousands(channel.subscriberCount)} subtitle="Subscribers" />
        </SettingsSection>
        <SettingsSection>
          <SettingsRow
            icon="notifications-outline"
            title="Notifications"
            subtitle={channel.muted ? 'Off' : 'On'}
            switchValue={!channel.muted}
            onSwitchChange={() => dispatch({ type: 'TOGGLE_MUTE', conversationId: channel.id })}
          />
          <SettingsRow
            icon="images-outline"
            title="Shared Media"
            value={`${mediaCount}`}
            onPress={() => navigation.navigate('SharedMedia', { conversationId: channel.id })}
            showChevron
          />
          <SettingsRow icon="megaphone-outline" title="Open Channel Feed" onPress={() => returnTo('ChannelFeed', channel.id)} />
        </SettingsSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: 10, paddingBottom: 32 },
});
