// Screen 19 — Settings
import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

import ProfileHeader from '../components/ProfileHeader';
import SettingsRow, { SettingsSection } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { fullName } from '../utils/selectors';

export default function SettingsScreen({ navigation }: ScreenProps<'Settings'>) {
  const { data, dispatch, resetDemoData } = useAppData();
  const { colors, settings, setTheme, resetAppearance } = useAppearance();
  const { me, session } = data;

  const confirmReset = () =>
    Alert.alert(
      'Reset demo data?',
      'All sent messages, created groups and channels, reactions and appearance settings will be restored to the original demonstration state. You will be signed out.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetAppearance();
            resetDemoData();
          },
        },
      ],
    );

  const confirmLogout = () =>
    Alert.alert('Log out?', 'You will return to the Welcome screen. Your local chats are kept.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => dispatch({ type: 'SIGN_OUT' }) },
    ]);

  return (
    <View style={[styles.flex, { backgroundColor: colors.sectionBackground }]}>
      <ProfileHeader id="me" name={fullName(me)} status="online" image={me.avatar} />
      <ScrollView contentContainerStyle={styles.content}>
        <SettingsSection title="Account">
          <SettingsRow title={session.phone || me.phone} subtitle="Phone number" />
          <SettingsRow title={`@${me.username}`} subtitle="Username" />
          {me.bio ? <SettingsRow title={me.bio} subtitle="Bio" /> : null}
        </SettingsSection>

        <SettingsSection title="Settings">
          <SettingsRow icon="color-palette-outline" title="Chat Appearance" subtitle="Theme, accent colour, text size" onPress={() => navigation.navigate('ChatAppearance')} showChevron />
          <SettingsRow
            icon="moon-outline"
            title="Night Mode"
            switchValue={settings.theme === 'dark'}
            onSwitchChange={(on) => setTheme(on ? 'dark' : 'light')}
          />
        </SettingsSection>

        <SettingsSection title="Demo">
          <SettingsRow
            icon="information-circle-outline"
            title="About this prototype"
            onPress={() =>
              Alert.alert(
                'About',
                'Offline academic prototype that recreates 20 Telegram for Android screens with React Native and Expo. All people, messages and media are fictional. Not affiliated with Telegram.',
              )
            }
          />
          <SettingsRow icon="refresh-outline" title="Reset Demo Data" onPress={confirmReset} />
          <SettingsRow icon="log-out-outline" title="Log Out" onPress={confirmLogout} danger />
        </SettingsSection>
        <Text style={[styles.footer, { color: colors.textSecondary }]}>Telegram UI prototype · course project</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: 10, paddingBottom: 32 },
  footer: { textAlign: 'center', fontSize: 13, marginTop: 8 },
});
