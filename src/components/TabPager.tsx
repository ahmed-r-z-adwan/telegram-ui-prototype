/**
 * A glass capsule of tabs above swipeable pages, as in Telegram's chat folders
 * and shared media. The pill behind the open tab follows the finger. The pages
 * fill the whole screen and scroll underneath the floating header.
 */
import React, { startTransition, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  SharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';

import { useAppearance } from '../context/AppearanceContext';
import { glassScroll } from '../utils/stillness';
import { Glass, GlassScreen } from './Glass';

export interface TabItem<K extends string> {
  key: K;
  label: string;
  /** Small counter next to the label. */
  badge?: number;
}

interface Props<K extends string> {
  tabs: TabItem<K>[];
  /** Places the tab bar inside the screen's header. */
  renderHeader: (tabBar: React.ReactNode) => React.ReactNode;
  renderPage: (key: K) => React.ReactNode;
  onChange?: (key: K) => void;
  /** Swiping between pages is switched off, e.g. while selecting chats. */
  locked?: boolean;
  /** Tab that is open at the start. */
  initial?: K;
  /** Floating parts above the pages, e.g. the compose button. */
  overlay?: React.ReactNode;
  fadeHeight?: number;
}

/** Height of the capsule plus the air below it. */
export const TAB_CAPSULE_SPACE = 46;
const MARGIN = 12;
const INNER = 3;

export default function TabPager<K extends string>({ tabs, renderHeader, renderPage, onChange, locked, initial, overlay, fadeHeight }: Props<K>) {
  const { colors } = useAppearance();
  const { width } = useWindowDimensions();
  const pagerRef = useRef<Animated.ScrollView>(null);
  const [first] = useState(() => Math.max(0, tabs.findIndex((t) => t.key === initial)));
  const scrollX = useSharedValue(first * width);
  const [index, setIndex] = useState(first);
  // Only the open page is built at once; the others follow when the screen is up.
  const [allPages, setAllPages] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => startTransition(() => setAllPages(true)), 500);
    return () => clearTimeout(timer);
  }, []);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.set(e.contentOffset.x);
  });

  const select = (next: number) => {
    if (next === index) return;
    setIndex(next);
    onChange?.(tabs[next].key);
  };

  const tabWidth = (width - MARGIN * 2 - INNER * 2) / tabs.length;
  const pill = useAnimatedStyle(() => ({
    transform: [{ translateX: interpolate(scrollX.get(), [0, width * (tabs.length - 1)], [0, tabWidth * (tabs.length - 1)], 'clamp') }],
  }));

  const tabBar = (
    <View accessibilityRole="tablist">
      <Glass radius={19} style={styles.bar}>
        <Animated.View style={[styles.pill, { width: tabWidth, backgroundColor: colors.tabPill }, pill]} pointerEvents="none" />
        {tabs.map((tab, i) => (
          <Pressable
            key={tab.key}
            onPress={() => {
              select(i);
              pagerRef.current?.scrollTo({ x: i * width, animated: true });
            }}
            disabled={locked}
            style={styles.tab}
            accessibilityRole="tab"
            accessibilityState={{ selected: i === index }}
            accessibilityLabel={tab.badge ? `${tab.label}, ${tab.badge} unread` : tab.label}
          >
            <TabLabel label={tab.label} page={i * width} width={width} scrollX={scrollX} active={colors.tabSelected} inactive={colors.textSecondary} />
            {tab.badge ? (
              <View style={[styles.badge, { backgroundColor: i === index ? colors.button : colors.badgeMuted }]}>
                <Text style={styles.badgeText} maxFontSizeMultiplier={1}>{tab.badge}</Text>
              </View>
            ) : null}
          </Pressable>
        ))}
      </Glass>
    </View>
  );

  return (
    <GlassScreen background={colors.background} header={renderHeader(tabBar)} overlay={overlay} fadeHeight={fadeHeight}>
      <Animated.ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        scrollEnabled={!locked}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentOffset={{ x: first * width, y: 0 }}
        onScroll={onScroll}
        scrollEventThrottle={16}
        {...glassScroll}
        onMomentumScrollEnd={(e) => {
          glassScroll.onMomentumScrollEnd();
          select(Math.round(e.nativeEvent.contentOffset.x / width));
        }}
        style={styles.pager}
      >
        {tabs.map((tab, i) => (
          <View key={tab.key} style={{ width }}>
            {allPages || i === index ? renderPage(tab.key) : null}
          </View>
        ))}
      </Animated.ScrollView>
    </GlassScreen>
  );
}

interface LabelProps {
  label: string;
  page: number;
  width: number;
  scrollX: SharedValue<number>;
  active: string;
  inactive: string;
}

function TabLabel({ label, page, width, scrollX, active, inactive }: LabelProps) {
  const style = useAnimatedStyle(() => ({
    color: interpolateColor(scrollX.get(), [page - width, page, page + width], [inactive, active, inactive]),
  }));
  // Four tabs share the width, so very large system fonts are capped here.
  return (
    <Animated.Text style={[styles.label, style]} maxFontSizeMultiplier={1.05} numberOfLines={1}>
      {label}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', height: 38, marginHorizontal: MARGIN, padding: INNER },
  pill: { position: 'absolute', left: INNER, top: INNER, bottom: INNER, borderRadius: 16 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 14.5, fontWeight: '600' },
  badge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', marginLeft: 5 },
  badgeText: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '600', lineHeight: 14 },
  pager: { flex: 1 },
});
