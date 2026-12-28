// Screen 02 — Phone Number
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FloatingActionButton from '../components/FloatingActionButton';
import { GlassScreen, useHeaderSpace } from '../components/Glass';
import NumberPad from '../components/NumberPad';
import OutlinedField from '../components/OutlinedField';
import ScreenHeader from '../components/ScreenHeader';
import { useAppearance } from '../context/AppearanceContext';
import { COUNTRIES, Country, DEFAULT_COUNTRY } from '../data/countries';
import type { ScreenProps } from '../navigation/types';
import { formatFullPhone, groupDigits, onlyDigits, validatePhone } from '../utils/validation';

export default function PhoneNumberScreen({ navigation }: ScreenProps<'PhoneNumber'>) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const headerSpace = useHeaderSpace();
  const [country, setCountry] = useState<Country>(DEFAULT_COUNTRY);
  const [number, setNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Takes an update function, so quick taps on the number pad never lose a digit.
  const change = (update: (current: string) => string) => {
    setNumber((current) => onlyDigits(update(current)).slice(0, country.maxDigits));
    setError(null);
  };

  const submit = () => {
    const problem = validatePhone(number, country);
    setError(problem);
    if (problem) return;
    navigation.navigate('Verification', { phone: formatFullPhone(country.dialCode, number, country.example) });
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Your phone number" center={<View />} />
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">Your phone number</Text>
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Please confirm your country code{'\n'}and enter your phone number.
          </Text>

          {/* Country selector */}
          <Pressable
            onPress={() => setPickerOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={`Country: ${country.name}. Change country`}
          >
            <OutlinedField label="Country">
              <Text style={styles.flag}>{country.flag}</Text>
              <Text style={[styles.countryName, { color: colors.text }]}>{country.name}</Text>
              <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
            </OutlinedField>
          </Pressable>

          {/* Dialing code + number */}
          <View style={styles.phoneRow}>
            <OutlinedField label="Phone number" active error={!!error}>
              <Text style={[styles.code, { color: colors.text }]}>{country.dialCode}</Text>
              <View style={[styles.codeLine, { backgroundColor: colors.badgeMuted }]} />
              <TextInput
                value={groupDigits(number, country.example)}
                onChangeText={(value) => change(() => value)}
                showSoftInputOnFocus={false} // the number pad below is used instead
                cursorColor={colors.primary}
                placeholder={country.example}
                placeholderTextColor={colors.badgeMuted}
                keyboardType="phone-pad"
                autoFocus
                style={[styles.numberInput, { color: colors.text }]}
                accessibilityLabel="Phone number"
                onSubmitEditing={submit}
              />
            </OutlinedField>
          </View>
          {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
          <Text style={[styles.sample, { color: colors.textSecondary }]}>
            Demo: any valid number works, e.g. United States 2025550123.
          </Text>
      </ScrollView>
      <FloatingActionButton icon="arrow-forward" label="Continue" onPress={submit} inline />
      <NumberPad onDigit={(d) => change((n) => n + d)} onBackspace={() => change((n) => n.slice(0, -1))} />

      {/* Country picker */}
      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <GlassScreen
          background={colors.background}
          header={<ScreenHeader title="Choose a country" leftAction={{ icon: 'arrow-back', label: 'Close', onPress: () => setPickerOpen(false) }} />}
        >
          <FlatList
            contentContainerStyle={{ paddingTop: headerSpace, paddingBottom: insets.bottom + 12 }}
            data={COUNTRIES}
            keyExtractor={(c) => c.code}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => {
                  setCountry(item);
                  setNumber('');
                  setError(null);
                  setPickerOpen(false);
                }}
                android_ripple={{ color: colors.ripple }}
                style={styles.countryRow}
                accessibilityRole="button"
                accessibilityLabel={`${item.name} ${item.dialCode}`}
              >
                <Text style={styles.flag}>{item.flag}</Text>
                <Text style={[styles.countryName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.dial, { color: colors.textSecondary }]}>{item.dialCode}</Text>
              </Pressable>
            )}
          />
        </GlassScreen>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 24, paddingTop: 26, paddingBottom: 12 },
  title: { fontSize: 23, fontWeight: '700', textAlign: 'center' },
  hint: { fontSize: 15.5, lineHeight: 22, textAlign: 'center', marginTop: 8, marginBottom: 32 },
  flag: { fontSize: 22, marginRight: 12 },
  countryName: { flex: 1, fontSize: 17 },
  phoneRow: { marginTop: 22 },
  code: { fontSize: 18 },
  codeLine: { width: 1, height: 26, marginHorizontal: 12 },
  numberInput: { flex: 1, fontSize: 18, height: 56, paddingVertical: 0, letterSpacing: 0.6 },
  error: { marginTop: 10, fontSize: 14 },
  sample: { marginTop: 18, fontSize: 13, textAlign: 'center' },
  countryRow: { flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 20 },
  dial: { fontSize: 16 },
});
