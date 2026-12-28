/**
 * Profile layout shared by Contact Profile, Group Information, Channel
 * Information and Settings, as in Telegram for Android:
 *   - scrolling folds the big header into a normal app bar;
 *   - tapping the avatar opens it as a full-width photo.
 *
 * Everything moves with transforms that are driven by two numbers: `fold`
 * (0 = open, 1 = app bar) and `photo` (0 = round avatar, 1 = full width).
 */
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useAppearance } from '../context/AppearanceContext';
import { hapticTick } from '../utils/haptics';
import Avatar from './Avatar';
import Icon, { IconName } from './Icon';

interface Props {
  id: string;
  name: string;
  status: string;
  image?: string;
  /** Floating round action on the header edge (e.g. "Send Message"). */
  fab?: { icon: IconName; label: string; onPress: () => void };
  children: React.ReactNode;
}

const BAR = 56;
const EXTRA = 92; // height that disappears while folding
const AVATAR = 64;
const AVATAR_SMALL = 40;

export default function ProfileHeader({ id, name, status, image, fab, children }: Props) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width, height } = useSafeAreaFrame();
  const { colors } = useAppearance();
  const [photoOpen, setPhotoOpen] = useState(false);

  const openHeight = insets.top + BAR + EXTRA;
  const photoHeight = Math.min(width, 480);
  const scrollY = useSharedValue(0);
  const photo = useSharedValue(0);
  const fold = useDerivedValue(() => interpolate(scrollY.get(), [0, EXTRA], [0, 1], 'clamp') * (1 - photo.get()));

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  const togglePhoto = (open: boolean) => {
    hapticTick();
    setPhotoOpen(open);
    photo.set(withTiming(open ? 1 : 0, { duration: 280, easing: Easing.out(Easing.cubic) }));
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

  /** Bottom edge of the header for the current state. */
  const edge = useDerivedValue(
    () => openHeight - fold.get() * EXTRA + photo.get() * (photoHeight - openHeight),
  );

  const background = useAnimatedStyle(() => ({ transform: [{ translateY: edge.get() - photoHeight }] }));

  const avatarTop = insets.top + BAR + 4;
  const avatarStyle = useAnimatedStyle(() => {
    const f = fold.get();
    const p = photo.get();
    const x = (20 + f * 36) * (1 - p);
    const y = (avatarTop + f * (insets.top + 8 - avatarTop)) * (1 - p);
    const size = (AVATAR + f * (AVATAR_SMALL - AVATAR)) * (1 - p) + width * p;
    return {
      borderRadius: (width / 2) * (1 - p),
      transform: [{ translateX: x }, { translateY: y }, { scale: size / width }],
    };
  });
  const shadeStyle = useAnimatedStyle(() => ({ opacity: photo.get() }));

  const textStyle = useAnimatedStyle(() => {
    const f = fold.get();
    const p = photo.get();
    const x = (102 + f * 6) * (1 - p) + 20 * p;
    const y = (avatarTop + 8 + f * (insets.top + 7 - avatarTop - 8)) * (1 - p) + (photoHeight - 66) * p;
    return { transform: [{ translateX: x }, { translateY: y }, { scale: 1 - f * 0.1 + p * 0.1 }] };
  });
  const fabStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: edge.get() - 28 }, { scale: 1 - fold.get() }],
    opacity: fold.get() > 0.95 ? 0 : 1,
  }));
  // The rows move down while the photo is open.
  const contentStyle = useAnimatedStyle(() => ({ transform: [{ translateY: photo.get() * (photoHeight - openHeight) }] }));

  return (
    <View style={styles.fill}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        scrollEnabled={!photoOpen}
        // Even a short page can scroll far enough to fold the header.
        contentContainerStyle={{ paddingTop: openHeight, paddingBottom: 32 + insets.bottom, minHeight: height + EXTRA }}
        snapToOffsets={[0, EXTRA]}
        snapToEnd={false}
      >
        <Animated.View style={[styles.content, contentStyle]}>{children}</Animated.View>
      </Animated.ScrollView>

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <Animated.View style={[styles.background, { height: photoHeight, backgroundColor: colors.profileHeader }, background]} />

        <Animated.View style={[styles.avatar, { width, height: photoHeight }, avatarStyle]}>
          <Pressable
            onPress={() => togglePhoto(!photoOpen)}
            accessibilityRole="imagebutton"
            accessibilityLabel={photoOpen ? 'Close photo' : `Open photo of ${name}`}
          >
            <Avatar image={image} id={id} name={name} size={width} square />
            <Animated.View style={[StyleSheet.absoluteFill, shadeStyle]} pointerEvents="none">
              <Svg width={width} height={photoHeight}>
                <Defs>
                  <LinearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor="#000" stopOpacity="0.35" />
                    <Stop offset="0.25" stopColor="#000" stopOpacity="0" />
                    <Stop offset="0.65" stopColor="#000" stopOpacity="0" />
                    <Stop offset="1" stopColor="#000" stopOpacity="0.55" />
                  </LinearGradient>
                </Defs>
                <Rect width={width} height={photoHeight} fill="url(#shade)" />
              </Svg>
            </Animated.View>
          </Pressable>
        </Animated.View>

        <Animated.View style={[styles.texts, { width: width - 130 }, textStyle]} pointerEvents="none">
          <Animated.Text style={[styles.name, { color: colors.headerText }]} numberOfLines={1} accessibilityRole="header">
            {name}
          </Animated.Text>
          <Animated.Text style={[styles.status, { color: colors.headerSubtext }]} numberOfLines={1}>
            {status}
          </Animated.Text>
        </Animated.View>

        <Pressable
          onPress={() => (photoOpen ? togglePhoto(false) : navigation.canGoBack() && navigation.goBack())}
          style={[styles.back, { top: insets.top + 4 }]}
          android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true }}
          accessibilityRole="button"
          accessibilityLabel="Back"
          hitSlop={8}
        >
          <Icon name="arrow-back" size={24} color={colors.headerText} />
        </Pressable>

        {fab ? (
          <Animated.View style={[styles.fabPlace, fabStyle]}>
            <Pressable
              onPress={fab.onPress}
              style={[styles.fab, { backgroundColor: colors.mode === 'dark' ? colors.primary : '#FFFFFF' }]}
              accessibilityRole="button"
              accessibilityLabel={fab.label}
            >
              <Icon name={fab.icon} size={24} color={colors.mode === 'dark' ? '#FFFFFF' : colors.primary} />
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
  content: { paddingTop: 10 },
  background: { position: 'absolute', top: 0, left: 0, right: 0, boxShadow: '0px 1px 3px rgba(0,0,0,0.2)' },
  avatar: { position: 'absolute', left: 0, top: 0, overflow: 'hidden', transformOrigin: 'top left' },
  texts: { position: 'absolute', left: 0, top: 0, transformOrigin: 'top left' },
  name: { fontSize: 20, fontWeight: '500' },
  status: { fontSize: 14, marginTop: 3 },
  back: { position: 'absolute', left: 4, width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  fabPlace: { position: 'absolute', right: 18, top: 0 },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 2px 5px rgba(0,0,0,0.28)',
  },
});
