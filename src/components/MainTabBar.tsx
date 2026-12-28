/**
 * Telegram 13's floating tab bar: a glass capsule with a tinted pill behind
 * the selected tab. The pill springs to a tapped tab and stretches with its
 * speed; it can also be picked up and dragged from tab to tab.
 *
 * Everything follows one number, `position` (0 = first tab ... 3 = last tab),
 * so the pill, the icon fills and the label colours can never get out of step.
 */
import React, { useEffect } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolateColor,
  SharedValue,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { useAppData } from '../context/AppDataContext';
import { useAppearance } from '../context/AppearanceContext';
import { TAB_BAR_HEIGHT, TAB_BAR_MARGIN, useTabBar } from '../context/TabBarContext';
import type { MainTabParamList } from '../navigation/types';
import { hapticTick } from '../utils/haptics';
import { fullName } from '../utils/selectors';
import Avatar from './Avatar';
import { EdgeFade, Glass } from './Glass';
import Icon, { IconName } from './Icon';

type TabName = keyof MainTabParamList;

const TABS: { name: TabName; label: string; icon?: IconName; activeIcon?: IconName }[] = [
  { name: 'ChatList', label: 'Chats', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles' },
  { name: 'Contacts', label: 'Contacts', icon: 'person-circle-outline', activeIcon: 'person-circle' },
  { name: 'Settings', label: 'Settings', icon: 'settings-outline', activeIcon: 'settings' },
  { name: 'MyProfile', label: 'Profile' }, // shows the user's photo
];

const MAX_WIDTH = 328;
const INNER = 4;
const SPRING = { damping: 19, stiffness: 230, mass: 0.9 };

interface Props {
  index: number;
  onSelect: (name: TabName) => void;
}

export default function MainTabBar({ index, onSelect }: Props) {
  const { colors } = useAppearance();
  const { data } = useAppData();
  const { hidden } = useTabBar();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const barWidth = Math.min(MAX_WIDTH, width - TAB_BAR_MARGIN * 2);
  const tabWidth = (barWidth - INNER * 2) / TABS.length;
  const unread = data.conversations.filter((c) => c.unreadCount > 0 && !c.muted).length;

  const position = useSharedValue(index);
  const speed = useSharedValue(0);
  const grabbed = useSharedValue(0);
  const start = useSharedValue(0);
  const away = useSharedValue(0);

  useEffect(() => {
    position.set(withSpring(index, SPRING));
  }, [index, position]);
  useEffect(() => {
    away.set(withTiming(hidden ? 1 : 0, { duration: 220 }));
  }, [hidden, away]);

  useAnimatedReaction(
    () => position.get(),
    (now, before) => speed.set(before === null ? 0 : now - before),
  );

  const open = (i: number) => onSelect(TABS[i].name);

  const drag = usePanGesture({
    activeOffsetX: [-10, 10],
    onActivate: () => {
      'worklet';
      start.set(position.get());
      grabbed.set(withSpring(1, SPRING));
    },
    onUpdate: (e) => {
      'worklet';
      const next = Math.min(TABS.length - 1, Math.max(0, start.get() + e.translationX / tabWidth));
      if (Math.round(next) !== Math.round(position.get())) scheduleOnRN(hapticTick);
      position.set(next);
    },
    onDeactivate: () => {
      'worklet';
      const target = Math.round(position.get());
      position.set(withSpring(target, SPRING));
      grabbed.set(withSpring(0, SPRING));
      scheduleOnRN(open, target);
    },
  });

  const pill = useAnimatedStyle(() => {
    const stretch = Math.min(0.3, Math.abs(speed.get()) * 1.6);
    return {
      transform: [
        { translateX: position.get() * tabWidth },
        { scaleX: 1 + stretch + grabbed.get() * 0.06 },
        { scaleY: 1 - stretch * 0.45 + grabbed.get() * 0.06 },
      ],
    };
  });
  const slide = useAnimatedStyle(() => ({
    opacity: 1 - away.get(),
    transform: [{ translateY: away.get() * (TAB_BAR_HEIGHT + 40) }],
  }));

  return (
    <Animated.View style={[styles.place, slide]} pointerEvents={hidden ? 'none' : 'box-none'}>
      <EdgeFade edge="bottom" height={insets.bottom + TAB_BAR_HEIGHT + 14} color={index === 0 ? colors.background : colors.sectionBackground} strength={0.9} />
      <GestureDetector gesture={drag}>
        <View style={{ width: barWidth, marginBottom: insets.bottom + TAB_BAR_MARGIN }} accessibilityRole="tablist" collapsable={false}>
          <Glass radius={TAB_BAR_HEIGHT / 2} style={styles.bar}>
            <Animated.View style={[styles.pill, { width: tabWidth, backgroundColor: colors.tabPill }, pill]} pointerEvents="none" />
            {TABS.map((tab, i) => (
              <Pressable
                key={tab.name}
                onPress={() => {
                  hapticTick();
                  open(i);
                }}
                style={styles.tab}
                accessibilityRole="tab"
                accessibilityState={{ selected: i === index }}
                accessibilityLabel={i === 0 && unread ? `${tab.label}, ${unread} unread` : tab.label}
              >
                {tab.icon && tab.activeIcon ? (
                  <TabIcon index={i} position={position} icon={tab.icon} activeIcon={tab.activeIcon} />
                ) : (
                  <TabPhoto index={i} position={position} image={data.me.avatar} name={fullName(data.me)} />
                )}
                {i === 0 && unread > 0 ? (
                  <View style={[styles.badge, { backgroundColor: colors.button }]} pointerEvents="none">
                    <Text style={styles.badgeText} maxFontSizeMultiplier={1}>{unread}</Text>
                  </View>
                ) : null}
                <TabLabel index={i} position={position} label={tab.label} />
              </Pressable>
            ))}
          </Glass>
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

interface PartProps {
  index: number;
  position: SharedValue<number>;
}

/** 1 when the pill is exactly behind this tab, 0 from half a tab away. */
function nearness(position: number, index: number): number {
  'worklet';
  return Math.max(0, 1 - Math.abs(position - index) * 1.6);
}

function TabIcon({ index, position, icon, activeIcon }: PartProps & { icon: IconName; activeIcon: IconName }) {
  const { colors } = useAppearance();
  const outline = useAnimatedStyle(() => ({ opacity: 1 - nearness(position.get(), index) }));
  const filled = useAnimatedStyle(() => {
    const near = nearness(position.get(), index);
    return { opacity: near, transform: [{ scale: 0.7 + near * 0.3 }] };
  });
  return (
    <View style={styles.icon}>
      <Animated.View style={outline}>
        <Icon name={icon} size={24} color={colors.headerText} />
      </Animated.View>
      <Animated.View style={[styles.over, filled]}>
        <Icon name={activeIcon} size={24} color={colors.tabSelected} />
      </Animated.View>
    </View>
  );
}

function TabPhoto({ index, position, image, name }: PartProps & { image?: string; name: string }) {
  const { colors } = useAppearance();
  const ring = useAnimatedStyle(() => {
    const near = nearness(position.get(), index);
    return { opacity: near, transform: [{ scale: 0.8 + near * 0.2 }] };
  });
  return (
    <View style={styles.icon}>
      <Avatar image={image} id="me" name={name} size={22} />
      <Animated.View style={[styles.ring, { borderColor: colors.tabSelected }, ring]} />
    </View>
  );
}

function TabLabel({ index, position, label }: PartProps & { label: string }) {
  const { colors } = useAppearance();
  const { headerText, tabSelected } = colors;
  const style = useAnimatedStyle(() => ({
    color: interpolateColor(nearness(position.get(), index), [0, 1], [headerText, tabSelected]),
  }));
  return (
    <Animated.Text style={[styles.label, style]} maxFontSizeMultiplier={1.1} numberOfLines={1}>
      {label}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  place: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: { height: TAB_BAR_HEIGHT, flexDirection: 'row', padding: INNER },
  pill: { position: 'absolute', left: INNER, top: INNER, bottom: INNER, borderRadius: 24 },
  tab: { flex: 1, alignItems: 'center', paddingTop: 4 },
  icon: { width: 26, height: 25, alignItems: 'center', justifyContent: 'center' },
  over: { position: 'absolute' },
  ring: { position: 'absolute', width: 27, height: 27, borderRadius: 14, borderWidth: 1.6 },
  label: { fontSize: 11.5, fontWeight: '600', marginTop: 1 },
  badge: { position: 'absolute', top: 2, left: '50%', marginLeft: 3, minWidth: 17, height: 16, borderRadius: 8, paddingHorizontal: 4.5, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '600', lineHeight: 13 },
});
