import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const WIDTH = 13;
const HEIGHT = 18;

/** The curved tail on the last bubble of a run, next to its sender. */
export default function BubbleTail({ color, side }: { color: string; side: 'left' | 'right' }) {
  return (
    <View pointerEvents="none" style={[styles.tail, side === 'right' ? styles.right : styles.left]}>
      <Svg width={WIDTH} height={HEIGHT} viewBox="0 0 13 18">
        {/* Down the bubble edge, curve outwards to the tip, straight back along the bottom. */}
        <Path d="M0 0 H6 C6 8.2 8.2 13.6 12.3 16.8 C12.9 17.3 12.6 18 11.9 18 H0 Z" fill={color} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  tail: { position: 'absolute', bottom: 0, width: WIDTH, height: HEIGHT },
  right: { right: -7 },
  left: { left: -7, transform: [{ scaleX: -1 }] },
});
