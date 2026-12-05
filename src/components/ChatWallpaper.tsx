import React from 'react';
import { Image, StyleSheet, View, ViewStyle } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import { wallpapers } from '../data/images';

/** Telegram-like doodle wallpaper behind chats; switches with the theme. */
export default function ChatWallpaper({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { settings } = useAppearance();
  return (
    <View style={[styles.fill, style]}>
      <Image source={wallpapers[settings.theme]} style={StyleSheet.absoluteFill} resizeMode="cover" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
