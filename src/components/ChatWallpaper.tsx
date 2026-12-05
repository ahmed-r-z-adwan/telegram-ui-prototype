import React from 'react';
import { ImageBackground, StyleSheet, ViewStyle } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import { wallpapers } from '../data/images';

/** Telegram-like doodle wallpaper behind chats; switches with the theme. */
export default function ChatWallpaper({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { settings } = useAppearance();
  return (
    <ImageBackground source={wallpapers[settings.theme]} style={[styles.fill, style]} resizeMode="cover">
      {children}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
