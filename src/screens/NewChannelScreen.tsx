// Screen 18 — New Channel
import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import KeyboardSpace from '../components/KeyboardSpace';
import PrimaryButton from '../components/PrimaryButton';
import { GlassScreen, useHeaderSpace } from '../components/Glass';
import ScreenHeader from '../components/ScreenHeader';
import { SettingsSection } from '../components/SettingsRow';
import { makeId, timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { MAX_TITLE_LENGTH, slugify, validateTitle } from '../utils/validation';
import { glassScroll } from '../utils/stillness';

export default function NewChannelScreen({ navigation }: ScreenProps<'NewChannel'>) {
  const { dispatch } = useAppData();
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const headerSpace = useHeaderSpace(4);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const created = useRef(false);
  const create = () => {
    const problem = validateTitle(title, 'channel');
    setError(problem);
    if (problem || created.current) return;
    created.current = true; // a quick second tap must not create it again
    const id = makeId('ch');
    dispatch({
      type: 'CREATE_CHANNEL',
      id,
      title,
      description,
      username: slugify(title),
      date: timestamp(),
    });
    navigation.reset({ index: 1, routes: [{ name: 'Main' }, { name: 'ChannelFeed', params: { conversationId: id } }] });
  };

  return (
    <KeyboardSpace>
      <GlassScreen
        background={colors.sectionBackground}
        header={<ScreenHeader title="New Channel" />}
        overlay={
          <View style={[styles.footer, { paddingBottom: insets.bottom + 14 }]}>
            <PrimaryButton title="Create Channel" onPress={create} />
          </View>
        }
      >
        <ScrollView {...glassScroll} contentContainerStyle={{ paddingTop: headerSpace, paddingBottom: insets.bottom + 90 }} keyboardShouldPersistTaps="handled">
          <SettingsSection>
            <View style={styles.top}>
              <View style={[styles.photo, { backgroundColor: colors.button }]} accessibilityLabel="Channel photo placeholder">
                <Ionicons name="camera" size={26} color="#FFFFFF" />
              </View>
              <TextInput
                value={title}
                onChangeText={(t) => {
                  setTitle(t);
                  setError(null);
                }}
                placeholder="Channel name"
                placeholderTextColor={colors.textSecondary}
                cursorColor={colors.primary}
                maxLength={MAX_TITLE_LENGTH}
                autoFocus
                style={[styles.input, { color: colors.text }]}
                accessibilityLabel="Channel name"
              />
            </View>
          </SettingsSection>
          {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
          <SettingsSection>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Description (optional)"
              placeholderTextColor={colors.textSecondary}
              cursorColor={colors.primary}
              multiline
              maxLength={255}
              style={[styles.description, { color: colors.text }]}
              accessibilityLabel="Channel description"
            />
          </SettingsSection>
          <Text style={[styles.help, { color: colors.textSecondary }]}>You can provide an optional description for your channel.</Text>
        </ScrollView>
      </GlassScreen>
    </KeyboardSpace>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  photo: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  input: { flex: 1, fontSize: 18, paddingVertical: 10 },
  description: { fontSize: 16, minHeight: 48, maxHeight: 130, paddingHorizontal: 18, paddingVertical: 12 },
  error: { fontSize: 14, marginHorizontal: 30, marginTop: -6, marginBottom: 10 },
  help: { fontSize: 14, marginHorizontal: 30, marginTop: -4, lineHeight: 20 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16 },
});
