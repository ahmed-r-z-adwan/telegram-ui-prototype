// Screen 19 — Settings
import React from 'react';
import { StyleSheet, Text } from 'react-native';

import ProfileHeader from '../components/ProfileHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useDialog } from '../context/DialogContext';
import { useTabBarSpace } from '../context/TabBarContext';
import { useThemeReveal } from '../context/ThemeRevealContext';
import type { TabScreenProps } from '../navigation/types';
import { fullName } from '../utils/selectors';

export default function SettingsScreen({ navigation }: TabScreenProps<'Settings'>) {
  const { data, dispatch, resetDemoData } = useAppData();
  const { colors, settings, resetAppearance } = useAppearance();
  const { switchTheme } = useThemeReveal();
  const showDialog = useDialog();
  const tabBarSpace = useTabBarSpace();
  const { me, session } = data;

  const confirmReset = () =>
    showDialog({
      title: 'Reset demo data?',
      message:
        'All sent messages, created groups and channels, reactions and appearance settings will be restored to the original demonstration state. You will be signed out.',
      action: 'Reset',
      danger: true,
      onConfirm: () => {
        resetAppearance();
        resetDemoData();
      },
    });

  const confirmLogout = () =>
    showDialog({
      title: 'Log out?',
      message: 'You will return to the Welcome screen. Your local chats are kept.',
      action: 'Log out',
      danger: true,
      onConfirm: () => dispatch({ type: 'SIGN_OUT' }),
    });

  return (
    <ProfileHeader
      id="me"
      name={fullName(me)}
      status={`${session.phone || me.phone} • @${me.username}`}
      image={me.avatar}
      showBack={false}
      bottomSpace={tabBarSpace + 12}
      menu={[{ icon: 'log-out-outline', label: 'Log Out', onPress: confirmLogout }]}
    >
      <SettingsSection>
        <SettingsRow tile="blue" icon="person" title="Account" subtitle="Number, username, bio" onPress={() => navigation.navigate('MyProfile')} />
        <SettingsRow
          tile="orange"
          icon="color-palette"
          title="Chat Appearance"
          subtitle="Theme, accent colour, text size"
          onPress={() => navigation.navigate('ChatAppearance')}
        />
        <SettingsRow
          tile="indigo"
          icon="moon"
          title="Night Mode"
          subtitle={settings.theme === 'dark' ? 'On' : 'Off'}
          switchValue={settings.theme === 'dark'}
          onSwitchChange={(on, at) => switchTheme(on ? 'dark' : 'light', at)}
        />
        <SettingsRow
          tile="green"
          icon="chatbubbles"
          title="Simulated Replies"
          subtitle="Contacts answer the messages you send"
          switchValue={data.simulateReplies}
          onSwitchChange={(enabled) => dispatch({ type: 'SET_SIMULATE_REPLIES', enabled })}
        />
      </SettingsSection>

      <SettingsSection>
        <SettingsRow
          tile="teal"
          icon="information"
          title="About this prototype"
          subtitle="Offline academic project"
          onPress={() =>
            showDialog({ title: 'About', message: 'Offline academic prototype that recreates 20 Telegram for Android screens with React Native and Expo. All people, messages and media are fictional. Not affiliated with Telegram.' })
          }
        />
        <SettingsRow tile="purple" icon="refresh" title="Reset Demo Data" subtitle="Restore the original chats" onPress={confirmReset} />
        <SettingsRow tile="red" icon="log-out" title="Log Out" onPress={confirmLogout} danger />
      </SettingsSection>
      <Text style={[styles.footer, { color: colors.textSecondary }]}>Telegram UI prototype · course project</Text>
    </ProfileHeader>
  );
}

const styles = StyleSheet.create({
  footer: { textAlign: 'center', fontSize: 13, marginTop: 4 },
});
