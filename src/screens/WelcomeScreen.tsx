// Screen 01 — Welcome
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import { useAppearance } from '../context/AppearanceContext';
import { logo } from '../data/images';
import type { ScreenProps } from '../navigation/types';

export default function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  const { colors } = useAppearance();
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.center}>
        <Image source={logo} style={styles.logo} accessibilityLabel="Telegram-style logo" />
        <Text style={[styles.title, { color: colors.text }]}>Telegram</Text>
        <Text style={[styles.text, { color: colors.textSecondary }]}>
          A <Text style={[styles.bold, { color: colors.text }]}>simple</Text> and{' '}
          <Text style={[styles.bold, { color: colors.text }]}>fast</Text> way to chat.{'\n'}
          Private chats, groups and channels in one place.
        </Text>
        <Text style={[styles.note, { color: colors.textSecondary }]}>Academic offline prototype — not affiliated with Telegram.</Text>
      </View>
      <PrimaryButton title="Start Messaging" onPress={() => navigation.navigate('PhoneNumber')} style={styles.button} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 150, height: 150, marginBottom: 28 },
  title: { fontSize: 26, fontWeight: '600', marginBottom: 12 },
  text: { fontSize: 16, textAlign: 'center', lineHeight: 24 },
  bold: { fontWeight: '600' },
  note: { fontSize: 12, marginTop: 24, textAlign: 'center' },
  button: { marginBottom: 24 },
});
