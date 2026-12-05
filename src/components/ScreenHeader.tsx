/**
 * Telegram-style app bar: coloured background, back arrow, optional avatar,
 * title + subtitle, and right-side icon actions.
 */
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import Avatar from './Avatar';

export interface HeaderAction {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
}

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  /** Hide the back arrow (e.g. Chat List uses a menu button instead). */
  showBack?: boolean;
  /** Replaces the back arrow, e.g. the hamburger menu. */
  leftAction?: HeaderAction;
  avatar?: { image?: string; id: string };
  onTitlePress?: () => void;
  actions?: HeaderAction[];
  /** Transparent header used by the media viewer. */
  transparent?: boolean;
  /** Custom content instead of the title (e.g. a search field). */
  center?: React.ReactNode;
  /** Extra content under the bar (e.g. tabs). */
  children?: React.ReactNode;
}

export default function ScreenHeader({
  title,
  subtitle,
  showBack = true,
  leftAction,
  avatar,
  onTitlePress,
  actions = [],
  transparent,
  center,
  children,
}: ScreenHeaderProps) {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { colors } = useAppearance();

  const left: HeaderAction | undefined =
    leftAction ?? (showBack ? { icon: 'arrow-back', label: 'Back', onPress: () => navigation.canGoBack() && navigation.goBack() } : undefined);

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top, backgroundColor: transparent ? 'rgba(0,0,0,0.45)' : colors.header },
      ]}
    >
      <View style={styles.bar}>
        {left ? (
          <Pressable
            onPress={left.onPress}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={left.label}
            android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true }}
            hitSlop={8}
          >
            <Ionicons name={left.icon} size={24} color={colors.headerText} />
          </Pressable>
        ) : (
          <View style={styles.leftSpacer} />
        )}

        {center ? (
          <View style={styles.titleArea}>{center}</View>
        ) : (
        <Pressable
          style={styles.titleArea}
          onPress={onTitlePress}
          disabled={!onTitlePress}
          accessibilityRole={onTitlePress ? 'button' : 'header'}
          accessibilityLabel={onTitlePress ? `${title}, open info` : title}
        >
          {avatar ? (
            <View style={styles.avatar}>
              <Avatar image={avatar.image} id={avatar.id} name={title} size={40} />
            </View>
          ) : null}
          <View style={styles.titles}>
            <Text style={[styles.title, subtitle ? styles.titleWithSubtitle : null, { color: colors.headerText }]} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: colors.headerSubtext }]} numberOfLines={1}>
                {subtitle}
              </Text>
            ) : null}
          </View>
        </Pressable>
        )}

        {actions.map((a) => (
          <Pressable
            key={a.label}
            onPress={a.onPress}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            android_ripple={{ color: 'rgba(255,255,255,0.2)', borderless: true }}
            hitSlop={8}
          >
            <Ionicons name={a.icon} size={24} color={colors.headerText} />
          </Pressable>
        ))}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { elevation: 3, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  bar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  leftSpacer: { width: 12 },
  titleArea: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 8, height: 56 },
  avatar: { marginRight: 12 },
  titles: { flex: 1 },
  title: { fontSize: 20, fontWeight: '500' },
  titleWithSubtitle: { fontSize: 18 },
  subtitle: { fontSize: 14, marginTop: 1 },
});
