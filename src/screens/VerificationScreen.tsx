// Screen 03 — Verification Code (fixed demo code 12345, no real SMS)
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';

import Icon from '../components/Icon';
import NumberPad from '../components/NumberPad';
import ScreenHeader from '../components/ScreenHeader';
import { TILES } from '../components/SettingsRow';
import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { DEMO_CODE } from '../data/seed';
import type { ScreenProps } from '../navigation/types';
import { isValidCode, onlyDigits } from '../utils/validation';

const CODE_LENGTH = DEMO_CODE.length;
/** Telegram's green for a correct code. */
const ACCEPTED = '#4BCB1C';

export default function VerificationScreen({ navigation, route }: ScreenProps<'Verification'>) {
  const { phone } = route.params;
  const { colors } = useAppearance();
  const { dispatch } = useAppData();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [accepted, setAccepted] = useState(false);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.get() }] }));

  const runShake = () => {
    shake.set(withSequence(...[10, -10, 8, -8, 0].map((x) => withTiming(x, { duration: 50 }))));
  };

  // The boxes turn green for a moment, then signing in swaps the navigator to
  // the main app (Chat List).
  useEffect(() => {
    if (!accepted) return;
    const timer = setTimeout(() => dispatch({ type: 'SIGN_IN', phone }), 350);
    return () => clearTimeout(timer);
  }, [accepted, dispatch, phone]);

  // Always the latest code, so quick taps on the number pad never lose a digit.
  const latest = useRef('');
  const update = (value: string) => {
    latest.current = value;
    setCode(value);
  };

  const onChange = (value: string) => {
    if (accepted) return;
    const digits = onlyDigits(value).slice(0, CODE_LENGTH);
    update(digits);
    setError(null);
    if (digits.length === CODE_LENGTH) {
      if (isValidCode(digits, DEMO_CODE)) {
        setAccepted(true);
      } else {
        setError('Invalid code. Please try again (demo code: 12345).');
        runShake();
        update('');
      }
    }
  };

  return (
    <View style={[styles.flex, { backgroundColor: colors.background }]}>
      <ScreenHeader title={phone} center={<View />} />
      <ScrollView style={styles.flex} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={TILES.blue} style={styles.badge}>
          <Icon name="mci:message-processing" size={44} color="#FFFFFF" />
        </LinearGradient>
        <Text style={[styles.title, { color: colors.text }]} accessibilityRole="header">Enter code</Text>
        <Text style={[styles.text, { color: colors.textSecondary }]}>
          Enter the activation code for{' '}
          {/* Non-breaking spaces keep the number on one line. */}
          <Text style={[styles.bold, { color: colors.text }]}>{phone.replace(/ /g, '\u00A0')}</Text>.
        </Text>
        <Text style={[styles.demo, { color: colors.textSecondary }]}>Demo prototype: no SMS is sent. The code is 12345.</Text>

        <Pressable onPress={() => inputRef.current?.focus()} accessibilityLabel="Code entry">
          <Animated.View style={[styles.boxes, shakeStyle]}>
            {Array.from({ length: CODE_LENGTH }).map((_, i) => {
              const active = i === code.length;
              return (
                <View
                  key={i}
                  style={[
                    styles.box,
                    { borderColor: accepted ? ACCEPTED : error ? colors.danger : active ? colors.button : colors.badgeMuted, borderWidth: active || accepted || error ? 2 : 1 },
                  ]}
                >
                  {code[i] ? (
                    <Animated.Text entering={ZoomIn.duration(120)} style={[styles.digit, { color: colors.text }]}>
                      {code[i]}
                    </Animated.Text>
                  ) : null}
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
          showSoftInputOnFocus={false} // the number pad below is used instead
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
      </ScrollView>
      <NumberPad onDigit={(d) => onChange(latest.current + d)} onBackspace={() => onChange(latest.current.slice(0, -1))} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 24, paddingBottom: 12, alignItems: 'center' },
  badge: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 23, fontWeight: '700', marginTop: 18 },
  text: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginTop: 10 },
  bold: { fontWeight: '500' },
  demo: { fontSize: 13, marginTop: 8, textAlign: 'center' },
  boxes: { flexDirection: 'row', marginTop: 32, gap: 10 },
  box: { width: 46, height: 54, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 24, fontWeight: '500' },
  hiddenInput: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  error: { marginTop: 16, fontSize: 14, textAlign: 'center' },
  link: { marginTop: 28 },
  linkText: { fontSize: 16, fontWeight: '500' },
});
