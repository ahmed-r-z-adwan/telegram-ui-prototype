// Screen 18 — New Channel
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import PrimaryButton from '../components/PrimaryButton';
import ScreenHeader from '../components/ScreenHeader';
import { makeId, timestamp, useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import type { ScreenProps } from '../navigation/types';
import { MAX_TITLE_LENGTH, slugify, validateTitle } from '../utils/validation';

export default function NewChannelScreen({ navigation }: ScreenProps<'NewChannel'>) {
  const { dispatch } = useAppData();
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const create = () => {
    const problem = validateTitle(title, 'channel');
    setError(problem);
    if (problem) return;
    const id = makeId('ch');
    dispatch({
      type: 'CREATE_CHANNEL',
      id,
      title,
      description,
      username: slugify(title),
      date: timestamp(),
    });
    navigation.reset({ index: 1, routes: [{ name: 'ChatList' }, { name: 'ChannelFeed', params: { conversationId: id } }] });
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title="New Channel" />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.top}>
            <View style={[styles.photo, { backgroundColor: colors.primary }]} accessibilityLabel="Channel photo placeholder">
              <Ionicons name="camera" size={28} color="#FFFFFF" />
            </View>
            <View style={styles.flex}>
              <TextInput
                value={title}
                onChangeText={(t) => {
                  setTitle(t);
                  setError(null);
                }}
                placeholder="Channel name"
                placeholderTextColor={colors.textSecondary}
                maxLength={MAX_TITLE_LENGTH}
                autoFocus
                style={[styles.input, { color: colors.text, borderBottomColor: error ? colors.danger : colors.primary }]}
                accessibilityLabel="Channel name"
              />
              {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
            </View>
          </View>
          <TextInput
            value={description}
            onChangeText={setDescription}
            placeholder="Description (optional)"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={255}
            style={[styles.input, styles.description, { color: colors.text, borderBottomColor: colors.separator }]}
            accessibilityLabel="Channel description"
          />
          <Text style={[styles.help, { color: colors.textSecondary }]}>
            You can provide an optional description for your channel.
          </Text>
        </ScrollView>
        <View style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}>
          <PrimaryButton title="Create Channel" onPress={create} />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 20 },
  top: { flexDirection: 'row', alignItems: 'center' },
  photo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginRight: 18 },
  input: { fontSize: 18, borderBottomWidth: 2, paddingVertical: 8 },
  description: { marginTop: 24, fontSize: 16, maxHeight: 120 },
  error: { fontSize: 13, marginTop: 6 },
  help: { fontSize: 14, marginTop: 10, lineHeight: 20 },
  footer: { paddingHorizontal: 20, paddingTop: 8 },
});
