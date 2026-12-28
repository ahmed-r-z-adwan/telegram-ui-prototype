// Fourth main tab — the user's own profile
import * as Clipboard from 'expo-clipboard';
import React from 'react';

import ProfileHeader from '../components/ProfileHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useTabBarSpace } from '../context/TabBarContext';
import type { TabScreenProps } from '../navigation/types';
import { fullName } from '../utils/selectors';

export default function MyProfileScreen({ navigation }: TabScreenProps<'MyProfile'>) {
  const { data } = useAppData();
  const { me, session } = data;
  return (
    <ProfileHeader
      id="me"
      name={fullName(me)}
      status="online"
      image={me.avatar}
      showBack={false}
      bottomSpace={useTabBarSpace() + 12}
      actions={[
        { icon: 'mci:link-variant', label: 'Copy Link', onPress: () => void Clipboard.setStringAsync(`t.me/${me.username}`) },
        { icon: 'color-palette', label: 'Appearance', onPress: () => navigation.navigate('ChatAppearance') },
        { icon: 'settings', label: 'Settings', onPress: () => navigation.navigate('Settings') },
      ]}
    >
      <SettingsSection>
        <SettingsRow title={session.phone || me.phone} subtitle="Mobile" />
        <SettingsRow title={`@${me.username}`} subtitle="Username" />
        {me.bio ? <SettingsRow title={me.bio} subtitle="Bio" /> : null}
      </SettingsSection>
    </ProfileHeader>
  );
}
