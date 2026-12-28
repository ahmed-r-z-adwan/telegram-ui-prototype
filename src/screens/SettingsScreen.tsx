// Screen 19 — Settings
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import ProfileHeader from '../components/ProfileHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useDialog } from '../context/DialogContext';
import { useThemeReveal } from '../context/ThemeRevealContext';
import type { ScreenProps } from '../navigation/types';
import { fullName } from '../utils/selectors';

export default function SettingsScreen({ navigation }: ScreenProps<'Settings'>) {
  const { data, dispatch, resetDemoData } = useAppData();
  const { colors, settings, resetAppearance } = useAppearance();
  const { switchTheme } = useThemeReveal();
  const showDialog = useDialog();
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
    <View style={[styles.flex, { backgroundColor: colors.sectionBackground }]}>
      <ProfileHeader id="me" name={fullName(me)} status="online" image={me.avatar}>
        <SettingsSection title="Account">
          <SettingsRow title={session.phone || me.phone} subtitle="Phone number" />
          <SettingsRow title={`@${me.username}`} subtitle="Username" />
          {me.bio ? <SettingsRow title={me.bio} subtitle="Bio" /> : null}
        </SettingsSection>

        <SettingsSection title="Settings">
          <SettingsRow icon="color-palette-outline" title="Chat Appearance" subtitle="Theme, accent colour, text size" onPress={() => navigation.navigate('ChatAppearance')} />
          <SettingsRow
            icon="moon-outline"
            title="Night Mode"
            switchValue={settings.theme === 'dark'}
            onSwitchChange={(on, at) => switchTheme(on ? 'dark' : 'light', at)}
          />
        </SettingsSection>

        <SettingsSection title="Demo">
          <SettingsRow
            icon="chatbubbles-outline"
            title="Simulated Replies"
            subtitle="Contacts answer the messages you send"
            switchValue={data.simulateReplies}
            onSwitchChange={(enabled) => dispatch({ type: 'SET_SIMULATE_REPLIES', enabled })}
          />
          <SettingsRow
            icon="information-circle-outline"
            title="About this prototype"
            onPress={() =>
              showDialog({ title: 'About', message: 'Offline academic prototype that recreates 20 Telegram for Android screens with React Native and Expo. All people, messages and media are fictional. Not affiliated with Telegram.' })
            }
          />
          <SettingsRow icon="refresh-outline" title="Reset Demo Data" onPress={confirmReset} />
          <SettingsRow icon="log-out-outline" title="Log Out" onPress={confirmLogout} danger />
        </SettingsSection>
        <Text style={[styles.footer, { color: colors.textSecondary }]}>Telegram UI prototype · course project</Text>
      </ProfileHeader>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  footer: { textAlign: 'center', fontSize: 13, marginTop: 8 },
});
