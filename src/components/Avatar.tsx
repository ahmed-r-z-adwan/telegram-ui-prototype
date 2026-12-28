import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { getImage } from '../data/images';
import { colorForId } from '../theme/colors';
import { initials } from '../utils/format';

interface AvatarProps {
  /** Image key from src/data/images.ts; falls back to initials. */
  image?: string;
  name: string;
  /** Used to pick a stable background colour for initials. */
  id: string;
  size?: number;
  /** No round corners: the opened profile photo. */
  square?: boolean;
  /** Small online dot, as on Telegram contact rows. */
  online?: boolean;
  /** Ring colour behind the online dot (usually the row background). */
  ringColor?: string;
  onlineColor?: string;
}

export default function Avatar({ image, name, id, size = 54, square = false, online, ringColor = '#FFFFFF', onlineColor = '#4BCB1C' }: AvatarProps) {
  const source = getImage(image);
  const radius = square ? 0 : size / 2;
  return (
    <View style={{ width: size, height: size }} accessibilityLabel={`${name} avatar`}>
      {source ? (
        // Decoded at the size it is shown: 0.1 MB instead of 1.6 MB for a list photo.
        <Image source={source} resizeMethod="resize" fadeDuration={0} style={{ width: size, height: size, borderRadius: radius }} />
      ) : (
        <View style={[styles.placeholder, { width: size, height: size, borderRadius: radius, backgroundColor: colorForId(id) }]}>
          <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials(name)}</Text>
        </View>
      )}
      {online ? (
        <View
          style={[
            styles.dot,
            { width: size * 0.28, height: size * 0.28, borderRadius: size * 0.14, borderColor: ringColor, backgroundColor: onlineColor },
          ]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: '#FFFFFF', fontWeight: '500' },
  dot: { position: 'absolute', right: 0, bottom: 0, borderWidth: 2 },
});
