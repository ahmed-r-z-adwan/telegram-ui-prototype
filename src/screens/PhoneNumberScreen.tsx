// Screen 02 — Phone Number
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FloatingActionButton from '../components/FloatingActionButton';
import NumberPad from '../components/NumberPad';
import ScreenHeader from '../components/ScreenHeader';
import { useAppearance } from '../context/AppearanceContext';
import { COUNTRIES, Country, DEFAULT_COUNTRY } from '../data/countries';
import type { ScreenProps } from '../navigation/types';
import { formatFullPhone, groupDigits, onlyDigits, validatePhone } from '../utils/validation';

export default function PhoneNumberScreen({ navigation }: ScreenProps<'PhoneNumber'>) {
  const { colors } = useAppearance();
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
      <ScreenHeader title="Your phone number" />
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={[styles.hint, { color: colors.textSecondary }]}>
            Please confirm your country code and enter your phone number.
          </Text>

          {/* Country selector */}
          <Pressable
            onPress={() => setPickerOpen(true)}
            style={[styles.field, { borderBottomColor: colors.primary }]}
            accessibilityRole="button"
            accessibilityLabel={`Country: ${country.name}. Change country`}
          >
            <Text style={styles.flag}>{country.flag}</Text>
            <Text style={[styles.countryName, { color: colors.text }]}>{country.name}</Text>
            <Ionicons name="chevron-down" size={20} color={colors.textSecondary} />
          </Pressable>

          {/* Dialing code + number */}
          <View style={styles.phoneRow}>
            <View style={[styles.codeBox, { borderBottomColor: colors.separator }]}>
              <Text style={[styles.code, { color: colors.text }]}>{country.dialCode}</Text>
            </View>
            <TextInput
              value={groupDigits(number, country.example)}
              onChangeText={(value) => change(() => value)}
              showSoftInputOnFocus={false} // the number pad below is used instead
              cursorColor={colors.primary}
              placeholder={country.example}
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
              autoFocus
              style={[styles.numberInput, { color: colors.text, borderBottomColor: error ? colors.danger : colors.primary }]}
              accessibilityLabel="Phone number"
              onSubmitEditing={submit}
            />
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
        <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]} edges={['bottom']}>
          <ScreenHeader
            title="Choose a country"
            leftAction={{ icon: 'arrow-back', label: 'Close', onPress: () => setPickerOpen(false) }}
          />
          <FlatList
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
        </SafeAreaView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 24 },
  hint: { fontSize: 15, lineHeight: 21, marginBottom: 24 },
  field: { flexDirection: 'row', alignItems: 'center', height: 48, borderBottomWidth: 2 },
  flag: { fontSize: 22, marginRight: 12 },
  countryName: { flex: 1, fontSize: 17 },
  phoneRow: { flexDirection: 'row', marginTop: 16 },
  codeBox: { width: 76, borderBottomWidth: 1, justifyContent: 'center', marginRight: 12 },
  code: { fontSize: 18 },
  numberInput: { flex: 1, fontSize: 18, height: 48, borderBottomWidth: 2, letterSpacing: 1 },
  error: { marginTop: 10, fontSize: 14 },
  sample: { marginTop: 20, fontSize: 13 },
  countryRow: { flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: 20 },
  dial: { fontSize: 16 },
});
