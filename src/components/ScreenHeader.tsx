/**
 * Floating app bar of Telegram 13. Nothing is attached to the edges any more:
 * the back arrow sits in a glass circle, the actions share a glass pill, and
 * the title is either plain centred text (lists) or a pill with the avatar
 * (chats). It is meant for the `header` slot of <GlassScreen>.
 */
import { useNavigation } from '@react-navigation/native';
import React, { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import Avatar from './Avatar';
import { Glass, HEADER_HEIGHT } from './Glass';
import Icon, { IconName } from './Icon';
import PopupMenu, { PopupItem } from './PopupMenu';
import ScalePressable from './ScalePressable';

export interface HeaderAction {
  icon: IconName;
  label: string;
  onPress: () => void;
}

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  /** Replaces the subtitle text, e.g. the animated "typing". */
  subtitleNode?: React.ReactNode;
  showBack?: boolean;
  /** Replaces the back arrow, e.g. "close" while selecting. */
  leftAction?: HeaderAction;
  /** Turns the title into the glass pill of a chat. */
  avatar?: { image?: string; id: string };
  onTitlePress?: () => void;
  actions?: HeaderAction[];
  /** Entries of the "⋮" menu; no entries, no button. */
  menu?: PopupItem[];
  /** Custom content instead of the title (e.g. a search field). */
  center?: React.ReactNode;
  /** Extra floating content under the bar (e.g. tabs). */
  children?: React.ReactNode;
}

export const PILL = 46;
const GAP = 6;

export default function ScreenHeader({
  title,
  subtitle,
  subtitleNode,
  showBack = true,
  leftAction,
  avatar,
  onTitlePress,
  actions = [],
  menu = [],
  center,
  children,
}: ScreenHeaderProps) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors } = useAppearance();
  const tone = avatar ? 'chat' : 'list';

  const left: HeaderAction | undefined =
    leftAction ?? (showBack ? { icon: 'arrow-back', label: 'Back', onPress: () => navigation.canGoBack() && navigation.goBack() } : undefined);
  const buttons = actions.length + (menu.length > 0 ? 1 : 0);
  // The centred title keeps clear of the wider side.
  const side = Math.max(left ? PILL : 0, buttons > 0 ? 8 + buttons * 38 : 0) + GAP * 2;

  const titles = (
    <>
      <Text style={[avatar ? styles.chatTitle : styles.title, { color: colors.headerText }]} numberOfLines={1}>
        {title}
      </Text>
      {subtitleNode ?? (subtitle ? (
        <Text style={[styles.subtitle, { color: colors.headerSubtext }]} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null)}
    </>
  );

  return (
    <View style={{ paddingTop: insets.top }} pointerEvents="box-none">
      <View style={styles.bar} pointerEvents="box-none">
        {avatar || center ? null : (
          <View style={[styles.centered, { paddingHorizontal: side }]} accessibilityRole="header" accessibilityLabel={title}>
            {titles}
          </View>
        )}

        {left ? <GlassButton {...left} tone={tone} /> : null}

        {avatar ? (
          <ScalePressable
            onPress={onTitlePress}
            disabled={!onTitlePress}
            depth={0.03}
            style={styles.flex}
            accessibilityLabel={`${title}, open info`}
          >
            <Glass radius={PILL / 2} tone="chat" style={styles.titlePill}>
              <Avatar image={avatar.image} id={avatar.id} name={title} size={42} />
              <View style={styles.chatTitles}>{titles}</View>
            </Glass>
          </ScalePressable>
        ) : center ? (
          <View style={styles.flex}>{center}</View>
        ) : (
          <View style={styles.flex} pointerEvents="none" />
        )}

        {buttons > 0 ? (
          <Animated.View key={buttons} entering={FadeIn.duration(160)} exiting={FadeOut.duration(100)}>
            <Glass radius={PILL / 2} tone={tone} style={[styles.actions, buttons === 1 ? styles.single : null]}>
              {actions.map((a) => (
                <PlainButton key={a.label} {...a} />
              ))}
              <HeaderMenu items={menu} />
            </Glass>
          </Animated.View>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Round glass button that stands alone (back, close, search). */
export function GlassButton({ icon, label, onPress, tone = 'list', size = PILL, color }: HeaderAction & { tone?: 'list' | 'chat'; size?: number; color?: string }) {
  const { colors } = useAppearance();
  return (
    <ScalePressable onPress={onPress} accessibilityLabel={label} hitSlop={4}>
      <Glass radius={size / 2} tone={tone} style={[styles.round, { width: size, height: size }]}>
        <Icon name={icon} size={24} color={color ?? colors.headerText} />
      </Glass>
    </ScalePressable>
  );
}

/** "⋮" button with its popup menu; draws nothing without entries. */
export function HeaderMenu({ items }: { items: PopupItem[] }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [open, setOpen] = useState(false);
  if (items.length === 0) return null;
  return (
    <>
      <PlainButton icon="ellipsis-vertical" label="More options" onPress={() => setOpen(true)} />
      <PopupMenu visible={open} anchor={{ x: width, y: insets.top + 30 }} items={items} onClose={() => setOpen(false)} />
    </>
  );
}

function PlainButton({ icon, label, onPress }: HeaderAction) {
  const { colors } = useAppearance();
  return (
    <ScalePressable onPress={onPress} depth={0.16} style={styles.plain} accessibilityLabel={label} hitSlop={4}>
      <Icon name={icon} size={23} color={colors.headerText} />
    </ScalePressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { height: HEADER_HEIGHT, flexDirection: 'row', alignItems: 'center', paddingHorizontal: GAP, gap: GAP },
  centered: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '600' },
  subtitle: { fontSize: 13.5, marginTop: 1 },
  titlePill: { height: PILL, flexDirection: 'row', alignItems: 'center', paddingLeft: 2, paddingRight: 16 },
  chatTitles: { flex: 1, marginLeft: 9 },
  chatTitle: { textAlign: 'left', fontSize: 17.5, lineHeight: 22, fontWeight: '600' },
  actions: { height: PILL, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  single: { width: PILL, justifyContent: 'center', paddingHorizontal: 0 },
  plain: { width: 38, height: PILL, alignItems: 'center', justifyContent: 'center' },
  round: { alignItems: 'center', justifyContent: 'center' },
});
