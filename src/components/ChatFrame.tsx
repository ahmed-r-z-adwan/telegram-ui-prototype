/**
 * Layout of every conversation screen: wallpaper and messages fill the whole
 * display, and the header, the pinned message and the composer float above
 * them. `children` receives the space these parts cover, so the first and the
 * last message can still be scrolled clear of the glass.
 */
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import ChatWallpaper from './ChatWallpaper';
import { EdgeFade, GlassScreen, useHeaderSpace } from './Glass';
import KeyboardSpace from './KeyboardSpace';
import { PINNED_BAR_HEIGHT } from './PinnedMessageBar';

interface Props {
  /** Every touch on the screen, before the part under it reacts. */
  onTouchStart?: () => void;
  header: React.ReactNode;
  /** Pinned message pill under the header. */
  pinned?: React.ReactNode;
  /** Composer or button row at the bottom. */
  dock: React.ReactNode;
  /** Round button above the dock ("scroll down"). */
  aboveDock?: React.ReactNode;
  children: (space: { top: number; bottom: number }) => React.ReactNode;
}

/** Edge colours of the two wallpapers, for the fades at the top and bottom. */
export const WALLPAPER_EDGE = { light: '#C9D6A9', dark: '#151E27' } as const;

export default function ChatFrame({ onTouchStart, header, pinned, dock, aboveDock, children }: Props) {
  const { colors } = useAppearance();
  const insets = useSafeAreaInsets();
  const headerSpace = useHeaderSpace();
  const [dockHeight, setDockHeight] = useState(insets.bottom + 55);
  const edge = WALLPAPER_EDGE[colors.mode];
  const top = headerSpace + (pinned ? PINNED_BAR_HEIGHT + 6 : 0);

  return (
    <KeyboardSpace onTouchStart={onTouchStart}>
      <GlassScreen
        background={edge}
        header={header}
        fadeHeight={headerSpace + 6}
        fadeColor={edge}
        fadeStrength={0.82}
        overlay={
          <>
            <EdgeFade edge="bottom" height={insets.bottom + 52} color={edge} strength={0.72} />
            {pinned ? <View style={[styles.pinned, { top: headerSpace }]}>{pinned}</View> : null}
            <View style={styles.dock} pointerEvents="box-none">
              {aboveDock}
              <View onLayout={(e) => setDockHeight(Math.round(e.nativeEvent.layout.height))} pointerEvents="box-none">
                {dock}
              </View>
            </View>
          </>
        }
      >
        <ChatWallpaper>{children({ top, bottom: dockHeight })}</ChatWallpaper>
      </GlassScreen>
    </KeyboardSpace>
  );
}

const styles = StyleSheet.create({
  pinned: { position: 'absolute', left: 7, right: 7 },
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
