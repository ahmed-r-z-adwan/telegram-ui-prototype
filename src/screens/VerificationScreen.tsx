// Screen 03 — Verification Code (fixed demo code 12345, no real SMS)
import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import ScreenHeader from '../components/ScreenHeader';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { DEMO_CODE } from '../data/seed';
import type { ScreenProps } from '../navigation/types';
import { isValidCode, onlyDigits } from '../utils/validation';

const CODE_LENGTH = DEMO_CODE.length;

export default function VerificationScreen({ navigation, route }: ScreenProps<'Verification'>) {
  const { phone } = route.params;
  const { colors } = useAppearance();
  const { dispatch } = useAppData();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const shake = useRef(new Animated.Value(0)).current;

  const runShake = () => {
    Animated.sequence(
      [10, -10, 8, -8, 0].map((toValue) => Animated.timing(shake, { toValue, duration: 50, useNativeDriver: true })),
    ).start();
  };

  const onChange = (value: string) => {
    const digits = onlyDigits(value).slice(0, CODE_LENGTH);
    setCode(digits);
    setError(null);
    if (digits.length === CODE_LENGTH) {
      if (isValidCode(digits, DEMO_CODE)) {
        // Signing in swaps the navigator to the main app (Chat List).
        dispatch({ type: 'SIGN_IN', phone });
      } else {
        setError('Invalid code. Please try again (demo code: 12345).');
        runShake();
        setCode('');
      }
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title={phone} />
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Enter code</Text>
        <Text style={[styles.text, { color: colors.textSecondary }]}>
          We've sent an SMS with an activation code to your phone{' '}
          <Text style={[styles.bold, { color: colors.text }]}>{phone}</Text>.
        </Text>
        <Text style={[styles.demo, { color: colors.textSecondary }]}>Demo prototype: no SMS is sent. Use code 12345.</Text>

        <Pressable onPress={() => inputRef.current?.focus()} accessibilityLabel="Code entry">
          <Animated.View style={[styles.boxes, { transform: [{ translateX: shake }] }]}>
            {Array.from({ length: CODE_LENGTH }).map((_, i) => {
              const active = i === code.length;
              return (
                <View
                  key={i}
                  style={[
                    styles.box,
                    { borderColor: error ? colors.danger : active ? colors.primary : colors.separator },
                  ]}
                >
                  <Text style={[styles.digit, { color: colors.text }]}>{code[i] ?? ''}</Text>
                </View>
              );
            })}
          </Animated.View>
        </Pressable>
        {/* Hidden input that actually receives the keystrokes */}
        <TextInput
          ref={inputRef}
          value={code}
          onChangeText={onChange}
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          autoFocus
          style={styles.hiddenInput}
          accessibilityLabel="Verification code"
          textContentType="oneTimeCode"
        />
        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}

        <Pressable onPress={() => navigation.goBack()} style={styles.link} accessibilityRole="button" hitSlop={8}>
          <Text style={[styles.linkText, { color: colors.primary }]}>Wrong number? Edit</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 24, alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '600', marginTop: 12 },
  text: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginTop: 10 },
  bold: { fontWeight: '600' },
  demo: { fontSize: 13, marginTop: 8, textAlign: 'center' },
  boxes: { flexDirection: 'row', marginTop: 32, gap: 10 },
  box: { width: 46, height: 54, borderWidth: 2, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 24, fontWeight: '600' },
  hiddenInput: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  error: { marginTop: 16, fontSize: 14, textAlign: 'center' },
  link: { marginTop: 28 },
  linkText: { fontSize: 16, fontWeight: '500' },
});
