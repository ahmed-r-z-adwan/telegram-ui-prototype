/**
 * Tabs in the app bar with swipeable pages below, as in Telegram's chat
 * folders and shared media. The underline follows the finger.
 */
import React, { useRef, useState } from 'react';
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
}

export default function TabPager<K extends string>({ tabs, renderHeader, renderPage, onChange, locked }: Props<K>) {
  const { colors } = useAppearance();
  const { width } = useWindowDimensions();
  const pagerRef = useRef<Animated.ScrollView>(null);
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);
  const [labelWidths, setLabelWidths] = useState<number[]>(() => tabs.map(() => 40));

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollX.set(e.contentOffset.x);
  });

  const select = (next: number) => {
    if (next === index) return;
    setIndex(next);
    onChange?.(tabs[next].key);
  };

  const tabWidth = width / tabs.length;
  const pages = tabs.map((_, i) => i * width);
  const underline = useAnimatedStyle(() => {
    const x = interpolate(scrollX.get(), pages, pages.map((_, i) => i * tabWidth + (tabWidth - labelWidths[i]) / 2), 'clamp');
    return { width: interpolate(scrollX.get(), pages, labelWidths, 'clamp'), transform: [{ translateX: x }] };
  });

  const tabBar = (
    <View style={styles.bar} accessibilityRole="tablist">
      {tabs.map((tab, i) => (
        <Pressable
          key={tab.key}
          onPress={() => {
            select(i);
            pagerRef.current?.scrollTo({ x: i * width, animated: true });
          }}
          disabled={locked}
          android_ripple={{ color: 'rgba(255,255,255,0.16)' }}
          style={styles.tab}
          accessibilityRole="tab"
          accessibilityState={{ selected: i === index }}
          accessibilityLabel={tab.badge ? `${tab.label}, ${tab.badge} unread` : tab.label}
        >
          <View
            style={styles.labelRow}
            onLayout={(e) => {
              const w = Math.round(e.nativeEvent.layout.width);
              setLabelWidths((all) => (all[i] === w ? all : all.map((old, j) => (j === i ? w : old))));
            }}
          >
            <TabLabel label={tab.label} page={i * width} width={width} scrollX={scrollX} active={colors.headerText} inactive={colors.headerSubtext} />
            {tab.badge ? (
              <View style={[styles.badge, { backgroundColor: i === index ? colors.headerText : colors.headerSubtext }]}>
                <Text style={[styles.badgeText, { color: colors.header }]} maxFontSizeMultiplier={1}>{tab.badge}</Text>
              </View>
            ) : null}
          </View>
        </Pressable>
      ))}
      <Animated.View style={[styles.underline, { backgroundColor: colors.headerText }, underline]} pointerEvents="none" />
    </View>
  );

  return (
    <>
      {renderHeader(tabBar)}
      <Animated.ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        scrollEnabled={!locked}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(e) => select(Math.round(e.nativeEvent.contentOffset.x / width))}
        style={styles.pager}
      >
        {tabs.map((tab) => (
          <View key={tab.key} style={{ width }}>
            {renderPage(tab.key)}
          </View>
        ))}
      </Animated.ScrollView>
    </>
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
  bar: { flexDirection: 'row', height: 46 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  labelRow: { flexDirection: 'row', alignItems: 'center' },
  label: { fontSize: 15, fontWeight: '500' },
  badge: { minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 5, alignItems: 'center', justifyContent: 'center', marginLeft: 5 },
  badgeText: { fontSize: 12, fontWeight: '500', lineHeight: 15 },
  underline: { position: 'absolute', left: 0, bottom: 0, height: 3, borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  pager: { flex: 1 },
});
