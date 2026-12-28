/**
 * Profile layout of Telegram 13, shared by Contact Profile, Group and Channel
 * Information, Settings and My Profile:
 *   - centred photo, name and status above a row of round-cornered buttons;
 *   - scrolling pulls the photo into the camera hole and docks the name in
 *     the floating app bar;
 *   - tapping the photo opens it across the full width.
 *
 * Everything moves with transforms that are driven by two numbers: `fold`
 * (0 = open, 1 = docked) and `photo` (0 = round avatar, 1 = full width).
 */
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import { hapticTick } from '../utils/haptics';
import Avatar from './Avatar';
import { GlassScreen } from './Glass';
import Icon, { IconName } from './Icon';
import type { PopupItem } from './PopupMenu';
import ScalePressable from './ScalePressable';
import ScreenHeader from './ScreenHeader';
import { glassScroll } from '../utils/stillness';

export interface ProfileAction {
  icon: IconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
}

interface Props {
  id: string;
  name: string;
  status: string;
  image?: string;
  /** Buttons under the name, e.g. Message, Mute, Leave. */
  actions?: ProfileAction[];
  menu?: PopupItem[];
  /** Main tabs have no back arrow. */
  showBack?: boolean;
  /** Space at the end of the page, e.g. for the floating tab bar. */
  bottomSpace?: number;
  children: React.ReactNode;
}

const AVATAR = 96;
// Distances from the status bar, measured on Telegram 13.4.6.
const AVATAR_TOP = 34;
const NAME_TOP = 142;
const STATUS_TOP = 172;
const CONTENT_TOP = 208;
// Where name and status rest once they are docked in the app bar.
const NAME_DOCKED = 5;
const STATUS_DOCKED = 29;
const FOLD = NAME_TOP - NAME_DOCKED;

export default function ProfileHeader({ id, name, status, image, actions = [], menu, showBack = true, bottomSpace, children }: Props) {
  const insets = useSafeAreaInsets();
  const { width, height } = useSafeAreaFrame();
  const { colors } = useAppearance();
  const focused = useIsFocused();
  const [photoOpen, setPhotoOpen] = useState(false);
  const [textWidths, setTextWidths] = useState({ name: 0, status: 0 });

  const top = insets.top;
  const photoHeight = Math.min(width, 480);
  const scrollY = useSharedValue(0);
  const photo = useSharedValue(0);
  const fold = useDerivedValue(() => interpolate(scrollY.get(), [0, FOLD], [0, 1], 'clamp') * (1 - photo.get()));

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const togglePhoto = (open: boolean) => {
    hapticTick();
    setPhotoOpen(open);
    photo.set(withTiming(open ? 1 : 0, { duration: 300, easing: Easing.out(Easing.cubic) }));
  };

  // Back first closes the photo, then leaves the screen.
  useEffect(() => {
    if (!photoOpen) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setPhotoOpen(false);
      photo.set(withTiming(0, { duration: 240 }));
      return true;
    });
    return () => sub.remove();
  }, [photoOpen, photo]);

  const avatarStyle = useAnimatedStyle(() => {
    const f = fold.get();
    const p = photo.get();
    const size = AVATAR * (1 - f * 0.84) * (1 - p) + width * p;
    // The centre travels to the middle of the status bar, where the camera is.
    const centre = interpolate(f, [0, 1], [top + AVATAR_TOP + AVATAR / 2, top / 2]);
    return {
      opacity: interpolate(f, [0.86, 0.98], [1, 0], 'clamp'),
      borderRadius: (width / 2) * (1 - p),
      transform: [{ translateX: ((width - size) / 2) * (1 - p) }, { translateY: (centre - size / 2) * (1 - p) }, { scale: size / width }],
    };
  });
  // Turns black on its way, so it seems to melt into the camera hole.
  const melt = useAnimatedStyle(() => ({ opacity: interpolate(fold.get(), [0.45, 0.85], [0, 1], 'clamp') }));
  const shade = useAnimatedStyle(() => ({ opacity: photo.get() }));

  const { headerText, headerSubtext } = colors;
  const nameStyle = useAnimatedStyle(() => {
    const p = photo.get();
    const y = Math.max(NAME_TOP - scrollY.get() * (1 - p), NAME_DOCKED) + top;
    return {
      transform: [
        { translateX: (20 - (width - textWidths.name) / 2) * p },
        { translateY: y * (1 - p) + (photoHeight - 68) * p },
        { scale: 1 - fold.get() * 0.16 },
      ],
    };
  });
  const statusStyle = useAnimatedStyle(() => {
    const p = photo.get();
    const y = interpolate(scrollY.get() * (1 - p), [0, FOLD], [STATUS_TOP, STATUS_DOCKED], 'clamp') + top;
    return {
      transform: [
        { translateX: (20 - (width - textWidths.status) / 2) * p },
        { translateY: y * (1 - p) + (photoHeight - 36) * p },
        { scale: 1 - fold.get() * 0.06 },
      ],
    };
  });
  const nameColor = useAnimatedStyle(() => ({ color: interpolateColor(photo.get(), [0, 1], [headerText, '#FFFFFF']) }));
  const statusColor = useAnimatedStyle(() => ({ color: interpolateColor(photo.get(), [0, 1], [headerSubtext, '#E6E6E6']) }));
  // The rows move down while the photo is open.
  const contentStyle = useAnimatedStyle(() => ({ transform: [{ translateY: photo.get() * (photoHeight + 14 - top - CONTENT_TOP) }] }));

  const hero = (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[styles.avatar, { width, height: photoHeight }, avatarStyle]}>
        <Pressable
          onPress={() => togglePhoto(!photoOpen)}
          accessibilityRole="imagebutton"
          accessibilityLabel={photoOpen ? 'Close photo' : `Open photo of ${name}`}
        >
          <Avatar image={image} id={id} name={name} size={width} square />
          <Animated.View style={[StyleSheet.absoluteFill, shade]} pointerEvents="none">
            <LinearGradient
              colors={['rgba(0,0,0,0.4)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.6)']}
              locations={[0, 0.25, 0.62, 1]}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, styles.black, melt]} pointerEvents="none" />
        </Pressable>
      </Animated.View>

      <Animated.View style={[styles.line, nameStyle]} pointerEvents="none">
        <Animated.Text
          style={[styles.name, { maxWidth: width - 132 }, nameColor]}
          numberOfLines={1}
          accessibilityRole="header"
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            setTextWidths((all) => ({ ...all, name: w }));
          }}
        >
          {name}
        </Animated.Text>
      </Animated.View>
      <Animated.View style={[styles.line, statusStyle]} pointerEvents="none">
        <Animated.Text
          style={[styles.status, { maxWidth: width - 60 }, statusColor]}
          numberOfLines={1}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            setTextWidths((all) => ({ ...all, status: w }));
          }}
        >
          {status}
        </Animated.Text>
      </Animated.View>
    </View>
  );

  return (
    <GlassScreen
      background={colors.sectionBackground}
      overlay={hero}
      header={
        <ScreenHeader
          title={name}
          center={<View pointerEvents="none" />}
          showBack={showBack}
          leftAction={photoOpen ? { icon: 'arrow-back', label: 'Close photo', onPress: () => togglePhoto(false) } : undefined}
          menu={menu}
        />
      }
    >
      {focused && photoOpen ? <StatusBar style="light" /> : null}
      <Animated.ScrollView
        {...glassScroll}
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollEnabled={!photoOpen}
        // Even a short page can scroll far enough to dock the name.
        contentContainerStyle={{ paddingTop: top + CONTENT_TOP, paddingBottom: bottomSpace ?? 28 + insets.bottom, minHeight: height + FOLD }}
        snapToOffsets={[0, FOLD]}
        snapToEnd={false}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={contentStyle}>
          {actions.length > 0 ? (
            <View style={styles.actions}>
              {actions.map((a) => (
                <ScalePressable key={a.label} onPress={a.onPress} depth={0.05} style={[styles.action, { backgroundColor: colors.background }]} accessibilityLabel={a.label}>
                  <Icon name={a.icon} size={23} color={a.danger ? colors.danger : colors.mode === 'dark' ? '#FFFFFF' : colors.primary} />
                  <Text style={[styles.actionLabel, { color: a.danger ? colors.danger : colors.text }]} numberOfLines={1} maxFontSizeMultiplier={1.15}>
                    {a.label}
                  </Text>
                </ScalePressable>
              ))}
            </View>
          ) : null}
          {children}
        </Animated.View>
      </Animated.ScrollView>
    </GlassScreen>
  );
}

const styles = StyleSheet.create({
  avatar: { position: 'absolute', left: 0, top: 0, overflow: 'hidden', transformOrigin: 'top left' },
  black: { backgroundColor: '#000000' },
  line: { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center' },
  name: { fontSize: 22, lineHeight: 28, fontWeight: '600' },
  status: { fontSize: 14.5, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 8, marginHorizontal: 12, marginBottom: 16 },
  action: { flex: 1, height: 58, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  actionLabel: { fontSize: 12, fontWeight: '500', marginTop: 3 },
});
