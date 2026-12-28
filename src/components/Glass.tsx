/**
 * The floating glass of Telegram 13: panels and buttons that blur whatever
 * scrolls underneath them.
 *
 *   <GlassScreen header={...} overlay={...}>  scrolling content  </GlassScreen>
 *
 * GlassScreen puts its children into a "blur target" and draws the header and
 * the overlay on top of it. Every <Glass> inside those two finds the target
 * through context and shows a blurred copy of it behind its tint. The blur
 * rests while something moves (see utils/stillness).
 */
import { BlurTargetView, BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { createContext, RefObject, useContext, useEffect, useRef, useState } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedProps } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppearance } from '../context/AppearanceContext';
import { withAlpha } from '../theme/colors';
import { stillness } from '../utils/stillness';

/** Height of the floating app bar below the status bar. */
export const HEADER_HEIGHT = 56;

export type GlassTargetRef = RefObject<React.ComponentRef<typeof View> | null>;

const GlassTargetContext = createContext<GlassTargetRef | null>(null);

/** Blur views are heavy to create, so they join after the screen has opened. */
const BLUR_AFTER_MS = 320;

function useOpened() {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setOpened(true), BLUR_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  return opened;
}

/** Space a list needs at its top so that it starts below the floating header. */
export function useHeaderSpace(extra = 0): number {
  return useSafeAreaInsets().top + HEADER_HEIGHT + extra;
}

interface GlassProps {
  radius: number;
  /** Chats use a slightly clearer glass than the lists; 'field' is for search. */
  tone?: 'list' | 'chat' | 'field';
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

export function Glass({ radius, tone = 'list', style, children }: GlassProps) {
  const { colors } = useAppearance();
  const fill = { list: colors.glass, chat: colors.glassChat, field: colors.glassField }[tone];
  const target = useContext(GlassTargetContext);
  return (
    <View style={[{ borderRadius: radius, boxShadow: colors.glassShadow }, style]}>
      <View style={[StyleSheet.absoluteFill, styles.clip, { borderRadius: radius }]} pointerEvents="none">
        {target ? <Blur target={target} dark={colors.mode === 'dark'} /> : null}
        <View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: radius, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.glassStroke, backgroundColor: fill },
          ]}
        />
      </View>
      {children}
    </View>
  );
}

const AnimatedBlurView = Animated.createAnimatedComponent(BlurView);
const INTENSITY = 28;

/** At intensity 0 Android skips the blur completely; hiding the view would not stop it. */
function Blur({ target, dark }: { target: GlassTargetRef; dark: boolean }) {
  const animatedProps = useAnimatedProps(() => ({ intensity: stillness.get() * INTENSITY }));
  return (
    <AnimatedBlurView
      blurTarget={target}
      blurMethod="dimezisBlurView"
      animatedProps={animatedProps}
      tint={dark ? 'dark' : 'light'}
      style={StyleSheet.absoluteFill}
    />
  );
}

interface EdgeFadeProps {
  edge: 'top' | 'bottom';
  height: number;
  /** Hex colour of the screen behind the content. */
  color: string;
  strength?: number;
}

/** Content melts into the background at the edges of the screen. */
export function EdgeFade({ edge, height, color, strength = 0.96 }: EdgeFadeProps) {
  const solid = withAlpha(color, strength);
  const middle = withAlpha(color, strength * 0.72);
  const clear = withAlpha(color, 0);
  return (
    <LinearGradient
      pointerEvents="none"
      colors={edge === 'top' ? [solid, middle, clear] : [clear, middle, solid]}
      locations={edge === 'top' ? [0, 0.6, 1] : [0, 0.4, 1]}
      style={[styles.fade, edge === 'top' ? styles.top : styles.bottom, { height }]}
    />
  );
}

interface GlassScreenProps {
  background: string;
  /** Floating app bar, drawn above the content. */
  header?: React.ReactNode;
  /** Other floating parts: composer, round buttons, selection bars. */
  overlay?: React.ReactNode;
  /** Height of the fade under the header; 0 switches it off. */
  fadeHeight?: number;
  fadeColor?: string;
  fadeStrength?: number;
  children: React.ReactNode;
}

export function GlassScreen({ background, header, overlay, fadeHeight, fadeColor, fadeStrength, children }: GlassScreenProps) {
  const target: GlassTargetRef = useRef(null);
  const opened = useOpened();
  const space = useHeaderSpace(10);
  const fade = fadeHeight ?? space;
  return (
    <GlassTargetContext.Provider value={opened ? target : null}>
      <View style={[styles.flex, { backgroundColor: background }]}>
        <BlurTargetView ref={target} style={styles.flex}>
          {/* The blur ignores the target's own background, so it is a child. */}
          <View style={[styles.flex, { backgroundColor: background }]}>{children}</View>
        </BlurTargetView>
        {fade > 0 ? <EdgeFade edge="top" height={fade} color={fadeColor ?? background} strength={fadeStrength} /> : null}
        {overlay}
        {header ? <View style={styles.header}>{header}</View> : null}
      </View>
    </GlassTargetContext.Provider>
  );
}

/** Lets a part outside GlassScreen (the main tab bar) blur a target of its own. */
export function GlassTarget({ target, children }: { target: GlassTargetRef; children: React.ReactNode }) {
  const opened = useOpened();
  return <GlassTargetContext.Provider value={opened ? target : null}>{children}</GlassTargetContext.Provider>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  clip: { overflow: 'hidden' },
  fade: { position: 'absolute', left: 0, right: 0 },
  top: { top: 0 },
  bottom: { bottom: 0 },
  header: { position: 'absolute', top: 0, left: 0, right: 0 },
});
