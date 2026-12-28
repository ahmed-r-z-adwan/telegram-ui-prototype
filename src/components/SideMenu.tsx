/**
 * Telegram Android's navigation drawer: user header plus menu items.
 * Every item performs a real action (no dead buttons). Close it by tapping
 * outside, with the back button, or by swiping it to the left.
 */
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { BackHandler, GestureResponderEvent, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { useThemeReveal } from '../context/ThemeRevealContext';
import { fullName } from '../utils/selectors';
import Avatar from './Avatar';

export interface MenuItem {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}

interface Props {
  visible: boolean;
  onClose: () => void;
  items: MenuItem[];
}

export default function SideMenu({ visible, onClose, items }: Props) {
  const { colors, settings } = useAppearance();
  const { switchTheme } = useThemeReveal();
  const { data } = useAppData();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const menuWidth = Math.min(width * 0.82, 320);

  // Stays mounted until the closing animation has finished.
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);
  const x = useSharedValue(-menuWidth);

  useEffect(() => {
    if (visible) {
      x.set(withTiming(0, { duration: 230, easing: Easing.out(Easing.cubic) }));
    } else {
      x.set(
        withTiming(-menuWidth, { duration: 190, easing: Easing.out(Easing.quad) }, (finished) => {
          'worklet';
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
    }
  }, [visible, menuWidth, x]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const drag = usePanGesture({
    activeOffsetX: [-12, 10000],
    onUpdate: (e) => {
      'worklet';
      x.set(Math.min(0, e.translationX));
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationX < -menuWidth * 0.3 || e.velocityX < -600) scheduleOnRN(onClose);
      else x.set(withTiming(0, { duration: 160 }));
    },
  });

  const menuStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const dimStyle = useAnimatedStyle(() => ({ opacity: interpolate(x.get(), [-menuWidth, 0], [0, 1], 'clamp') }));

  if (!mounted) return null;

  const name = fullName(data.me);
  const dark = settings.theme === 'dark';

  return (
    <GestureDetector gesture={drag}>
      <View style={[StyleSheet.absoluteFill, styles.root]} collapsable={false}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.dim, dimStyle]}>
          <Pressable style={styles.fill} onPress={onClose} accessibilityLabel="Close menu" />
        </Animated.View>
        <Animated.View style={[styles.menu, { width: menuWidth, backgroundColor: colors.background }, menuStyle]}>
          <View style={[styles.header, { backgroundColor: colors.header, paddingTop: insets.top + 16 }]}>
            <View style={styles.headerTop}>
              <Avatar image={data.me.avatar} id="me" name={name} size={64} />
              <Pressable
                onPress={(e: GestureResponderEvent) =>
                  switchTheme(dark ? 'light' : 'dark', { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })
                }
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={dark ? 'Switch to light theme' : 'Switch to dark theme'}
              >
                <Ionicons name={dark ? 'sunny' : 'moon'} size={24} color={colors.headerText} />
              </Pressable>
            </View>
            <Text style={[styles.name, { color: colors.headerText }]}>{name}</Text>
            <Text style={[styles.phone, { color: colors.headerSubtext }]}>{data.session.phone || data.me.phone}</Text>
          </View>
          <View style={styles.items}>
            {items.map((item) => (
              <Pressable
                key={item.label}
                onPress={() => {
                  onClose();
                  item.onPress();
                }}
                android_ripple={{ color: colors.ripple }}
                style={styles.item}
                accessibilityRole="button"
              >
                <Ionicons name={item.icon} size={24} color={colors.textSecondary} style={styles.itemIcon} />
                <Text style={[styles.itemText, { color: colors.text }]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: { zIndex: 20 },
  fill: { flex: 1 },
  dim: { backgroundColor: 'rgba(0,0,0,0.45)' },
  menu: { height: '100%', elevation: 16 },
  header: { paddingHorizontal: 20, paddingBottom: 14 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  name: { fontSize: 16, fontWeight: '500', marginTop: 16 },
  phone: { fontSize: 14, marginTop: 2 },
  items: { paddingTop: 8 },
  item: { flexDirection: 'row', alignItems: 'center', height: 50, paddingHorizontal: 20 },
  itemIcon: { marginRight: 28 },
  itemText: { fontSize: 16, fontWeight: '500' },
});
