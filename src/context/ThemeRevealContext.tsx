/**
 * Telegram's circular theme switch. A picture of the old theme is laid over
 * the app, the theme changes underneath, and the picture shrinks as a circle
 * into the point that was touched.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaFrame } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import type { ThemeMode } from '../models/types';
import { useAppearance } from './AppearanceContext';

interface Point {
  x: number;
  y: number;
}

interface ThemeRevealValue {
  /** Changes the theme; with a point, the change starts from there. */
  switchTheme: (theme: ThemeMode, from?: Point) => void;
}

const ThemeRevealContext = createContext<ThemeRevealValue | null>(null);

export function ThemeRevealProvider({ children }: { children: React.ReactNode }) {
  const { settings, setTheme } = useAppearance();
  const { width, height } = useSafeAreaFrame();
  const rootRef = useRef<React.ComponentRef<typeof View>>(null);
  /** The theme that is on its way; undefined when nothing is running. */
  const wanted = useRef<ThemeMode | undefined>(undefined);
  const [shot, setShot] = useState<{ uri: string; from: Point; theme: ThemeMode } | null>(null);
  const scale = useSharedValue(1);

  const finish = useCallback(() => {
    setShot(null);
    wanted.current = undefined;
  }, []);

  const switchTheme = useCallback(
    (theme: ThemeMode, from?: Point) => {
      if (theme === (wanted.current ?? settings.theme)) return;
      // A second tap cancels the running change and takes effect at once.
      if (wanted.current) finish();
      else if (from) {
        wanted.current = theme;
        captureRef(rootRef, { format: 'jpg', quality: 0.92, result: 'tmpfile' })
          .then((uri) => {
            if (wanted.current !== theme) return;
            scale.set(1);
            setShot({ uri, from, theme });
          })
          // No picture, no animation: the theme still changes.
          .catch(() => {
            if (wanted.current !== theme) return;
            setTheme(theme);
            wanted.current = undefined;
          });
        return;
      }
      setTheme(theme);
    },
    [settings.theme, setTheme, scale, finish],
  );

  // Once the picture covers the app the theme changes, unseen.
  const start = () => {
    if (shot) setTheme(shot.theme);
  };

  // Every view gets new colours at once, which takes the UI thread a moment.
  // The circle starts after that work: when two frames in a row were on time.
  const switched = shot !== null && settings.theme === shot.theme;
  useEffect(() => {
    if (!switched) return;
    scheduleOnUI(() => {
      'worklet';
      let last = 0;
      let calm = 0;
      let frames = 0;
      const wait = (now: number) => {
        calm = last > 0 && now - last < 34 ? calm + 1 : 0;
        last = now;
        frames += 1;
        if (calm < 2 && frames < 40) {
          requestAnimationFrame(wait);
          return;
        }
        scale.set(
          withTiming(0.001, { duration: 420, easing: Easing.inOut(Easing.quad) }, () => {
            'worklet';
            scheduleOnRN(finish);
          }),
        );
      };
      requestAnimationFrame(wait);
    });
  }, [switched, scale, finish]);

  // Circle around the touch point that is large enough to reach every corner.
  const from = shot?.from ?? { x: 0, y: 0 };
  const radius = Math.ceil(Math.hypot(Math.max(from.x, width - from.x), Math.max(from.y, height - from.y)));

  // The circle shrinks and the picture inside grows by the same factor, so the
  // picture seems to stand still. Transforms only: no layout work per frame.
  const circle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const picture = useAnimatedStyle(() => ({ transform: [{ scale: 1 / scale.get() }] }));

  const value = useMemo(() => ({ switchTheme }), [switchTheme]);
  return (
    <ThemeRevealContext.Provider value={value}>
      <View ref={rootRef} style={styles.fill} collapsable={false}>
        {children}
      </View>
      {shot ? (
        <Animated.View
          style={[
            styles.circle,
            { left: from.x - radius, top: from.y - radius, width: radius * 2, height: radius * 2, borderRadius: radius },
            circle,
          ]}
        >
          <Animated.View style={[StyleSheet.absoluteFill, picture]}>
            <Image
              source={{ uri: shot.uri }}
              onLoad={start}
              fadeDuration={0}
              style={{ position: 'absolute', left: radius - from.x, top: radius - from.y, width, height }}
            />
          </Animated.View>
        </Animated.View>
      ) : null}
    </ThemeRevealContext.Provider>
  );
}

export function useThemeReveal(): ThemeRevealValue {
  const ctx = useContext(ThemeRevealContext);
  if (!ctx) throw new Error('useThemeReveal must be used inside ThemeRevealProvider');
  return ctx;
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  circle: { position: 'absolute', overflow: 'hidden' },
});
