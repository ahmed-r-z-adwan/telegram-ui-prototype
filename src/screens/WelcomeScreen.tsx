// Screen 01 — Welcome (Telegram's introduction pages)
import { useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

import Icon, { IconName } from '../components/Icon';
import PrimaryButton from '../components/PrimaryButton';
import { useAppearance } from '../context/AppearanceContext';
import { logo } from '../data/images';
import type { ScreenProps } from '../navigation/types';

/** Words between asterisks are shown bold. */
const PAGES: { title: string; text: string; icon?: IconName }[] = [
  { title: 'Telegram', text: 'A *simple* and *fast* way to chat.\nPrivate chats, groups and channels.' },
  { title: 'Fast', text: 'Messages appear *instantly*,\neven without a connection.', icon: 'mci:lightning-bolt' },
  { title: 'Together', text: '*Groups* for your class or team,\n*channels* for everyone.', icon: 'people' },
  { title: 'Expressive', text: 'Photos, voice messages,\n*replies* and *reactions*.', icon: 'heart' },
  { title: 'Yours', text: 'Day or night, six accent colours\nand your own *text size*.', icon: 'color-palette' },
];

const ART = 150;

export default function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  const { colors } = useAppearance();
  const { width } = useWindowDimensions();
  const focused = useIsFocused();
  const scrollX = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.set(e.contentOffset.x);
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* No app bar here: a white background needs dark status-bar icons. */}
      {focused && colors.mode === 'light' ? <StatusBar style="dark" /> : null}
      <View style={styles.center}>
        {/* The circle stays; only the drawing inside changes with the page. */}
        <View style={styles.art}>
          <Svg width={ART} height={ART} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor="#42AAE6" />
                <Stop offset="1" stopColor="#2282C8" />
              </LinearGradient>
            </Defs>
            <Circle cx={ART / 2} cy={ART / 2} r={ART / 2} fill="url(#sky)" />
          </Svg>
          {PAGES.map((page, i) => (
            <PageArt key={page.title} index={i} width={width} scrollX={scrollX} icon={page.icon} />
          ))}
        </View>

        <Animated.ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          style={styles.pager}
          accessibilityLabel="Introduction, swipe for more"
        >
          {PAGES.map((page) => (
            <View key={page.title} style={[styles.page, { width }]}>
              <Text style={[styles.title, { color: colors.text }]}>{page.title}</Text>
              <Text style={[styles.text, { color: colors.textSecondary }]}>
                {page.text.split('*').map((part, i) => (
                  <Text key={i} style={i % 2 ? [styles.bold, { color: colors.text }] : null}>
                    {part}
                  </Text>
                ))}
              </Text>
            </View>
          ))}
        </Animated.ScrollView>

        <View style={styles.dots}>
          {PAGES.map((page, i) => (
            <Dot key={page.title} index={i} width={width} scrollX={scrollX} color={colors.primary} />
          ))}
        </View>
      </View>

      <PrimaryButton title="Start Messaging" onPress={() => navigation.navigate('PhoneNumber')} style={styles.button} />
      <Text style={[styles.note, { color: colors.textSecondary }]}>Academic offline prototype, not affiliated with Telegram.</Text>
    </SafeAreaView>
  );
}

interface PageProps {
  index: number;
  width: number;
  scrollX: SharedValue<number>;
}

/** Fades and turns in while its page arrives, and out while it leaves. */
function PageArt({ index, width, scrollX, icon }: PageProps & { icon?: IconName }) {
  const style = useAnimatedStyle(() => {
    const offset = scrollX.get() / width - index;
    const near = interpolate(Math.abs(offset), [0, 0.6], [1, 0], 'clamp');
    return { opacity: near, transform: [{ translateX: -offset * 60 }, { scale: 0.5 + near * 0.5 }, { rotate: `${-offset * 50}deg` }] };
  });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.glyph, style]}>
      {icon ? <Icon name={icon} size={82} color="#FFFFFF" /> : <Image source={logo} fadeDuration={0} style={styles.logo} accessibilityLabel="Telegram-style logo" />}
    </Animated.View>
  );
}

function Dot({ index, width, scrollX, color }: PageProps & { color: string }) {
  const style = useAnimatedStyle(() => {
    const near = interpolate(Math.abs(scrollX.get() / width - index), [0, 1], [1, 0], 'clamp');
    return { width: 6 + near * 12, opacity: 0.3 + near * 0.7 };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: color }, style]} />;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  art: { width: ART, height: ART, marginBottom: 32 },
  glyph: { alignItems: 'center', justifyContent: 'center' },
  logo: { width: ART, height: ART },
  pager: { flexGrow: 0 },
  page: { alignItems: 'center', paddingHorizontal: 24 },
  title: { fontSize: 26, fontWeight: '500', marginBottom: 12 },
  text: { fontSize: 16, textAlign: 'center', lineHeight: 24, minHeight: 48 },
  bold: { fontWeight: '500' },
  dots: { flexDirection: 'row', gap: 6, marginTop: 28 },
  dot: { height: 6, borderRadius: 3 },
  button: { marginHorizontal: 24 },
  note: { fontSize: 12, marginTop: 14, marginBottom: 16, textAlign: 'center' },
});
