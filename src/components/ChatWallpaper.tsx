import React from 'react';
import { Dimensions, Image, StyleSheet, View, ViewStyle } from 'react-native';

import { useAppearance } from '../context/AppearanceContext';
import { wallpapers } from '../data/images';

/**
 * Telegram-like doodle wallpaper behind chats; switches with the theme.
 * It always has the size of the screen, system bars included, so it stays still
 * when the keyboard or the emoji panel makes the chat shorter.
 */
export default function ChatWallpaper({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const { settings } = useAppearance();
  const { width, height } = Dimensions.get('screen');
  return (
    <View style={[styles.fill, style]}>
      <Image source={wallpapers[settings.theme]} fadeDuration={0} style={[styles.image, { width, height }]} resizeMode="cover" />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
  image: { position: 'absolute', top: 0, left: 0 },
});
