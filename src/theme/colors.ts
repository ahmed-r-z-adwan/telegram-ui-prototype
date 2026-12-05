/**
 * Colour palettes modelled on Telegram for Android's default "Day" (light)
 * and "Night" (dark) themes. Accent colours change the app bar, buttons,
 * links, checkboxes and outgoing bubbles.
 */
import type { AccentKey, ThemeMode } from '../models/types';

export interface Accent {
  key: AccentKey;
  label: string;
  /** Buttons, links, FAB, checkboxes, unread online status. */
  primary: string;
  /** Light theme app bar. */
  header: string;
  /** Outgoing bubble in the light theme. */
  outBubbleLight: string;
  /** Outgoing bubble in the dark theme. */
  outBubbleDark: string;
}

export const ACCENTS: Accent[] = [
  { key: 'blue', label: 'Blue', primary: '#3E88CE', header: '#527DA3', outBubbleLight: '#EFFEDD', outBubbleDark: '#2B5278' },
  { key: 'cyan', label: 'Cyan', primary: '#1FA4B8', header: '#2A8E9F', outBubbleLight: '#E1F7F9', outBubbleDark: '#1E5862' },
  { key: 'green', label: 'Green', primary: '#3FA45B', header: '#4A8F5D', outBubbleLight: '#E5F8DA', outBubbleDark: '#2D5A36' },
  { key: 'violet', label: 'Violet', primary: '#8A65D6', header: '#7559A8', outBubbleLight: '#EEE7FC', outBubbleDark: '#4B3B78' },
  { key: 'pink', label: 'Pink', primary: '#D6588E', header: '#B5527B', outBubbleLight: '#FCE6EF', outBubbleDark: '#6B2D49' },
  { key: 'orange', label: 'Orange', primary: '#E8862F', header: '#C27839', outBubbleLight: '#FDEFDC', outBubbleDark: '#6E4420' },
];

export function getAccent(key: AccentKey): Accent {
  return ACCENTS.find((a) => a.key === key) ?? ACCENTS[0];
}

export interface Palette {
  mode: ThemeMode;
  /** Screen background (lists, settings). */
  background: string;
  /** Grey background between settings sections. */
  sectionBackground: string;
  header: string;
  headerText: string;
  headerSubtext: string;
  text: string;
  textSecondary: string;
  separator: string;
  primary: string;
  /** Unread badge (Telegram uses green-blue accent; muted chats use grey). */
  badge: string;
  badgeMuted: string;
  inBubble: string;
  outBubble: string;
  inBubbleText: string;
  outBubbleText: string;
  inTime: string;
  outTime: string;
  checks: string;
  serviceBubble: string;
  serviceText: string;
  inputBackground: string;
  fab: string;
  danger: string;
  online: string;
  ripple: string;
}

export function buildPalette(mode: ThemeMode, accentKey: AccentKey): Palette {
  const accent = getAccent(accentKey);
  if (mode === 'dark') {
    return {
      mode,
      background: '#1D2733',
      sectionBackground: '#151E27',
      header: '#212D3B',
      headerText: '#FFFFFF',
      headerSubtext: '#8B9AAB',
      text: '#F5F5F5',
      textSecondary: '#7D8B99',
      separator: '#10171F',
      primary: accent.primary,
      badge: accent.primary,
      badgeMuted: '#3E4A58',
      inBubble: '#182533',
      outBubble: accent.outBubbleDark,
      inBubbleText: '#F5F5F5',
      outBubbleText: '#FFFFFF',
      inTime: '#6D7F8F',
      outTime: '#7DA8D3',
      checks: '#72BCFD',
      serviceBubble: 'rgba(0,0,0,0.35)',
      serviceText: '#FFFFFF',
      inputBackground: '#1D2733',
      fab: accent.primary,
      danger: '#EF5B5B',
      online: accent.primary,
      ripple: 'rgba(255,255,255,0.08)',
    };
  }
  return {
    mode,
    background: '#FFFFFF',
    sectionBackground: '#F0F0F0',
    header: accent.header,
    headerText: '#FFFFFF',
    headerSubtext: '#D7E5F2',
    text: '#222222',
    textSecondary: '#8B8D8F',
    separator: '#E6E6E6',
    primary: accent.primary,
    badge: '#4ECC5E',
    badgeMuted: '#C7C7C7',
    inBubble: '#FFFFFF',
    outBubble: accent.outBubbleLight,
    inBubbleText: '#000000',
    outBubbleText: '#000000',
    inTime: '#A1AAB3',
    // Telegram's classic green ticks suit the blue/green accents; others reuse the accent.
    outTime: accent.key === 'blue' || accent.key === 'green' ? '#6CAE6A' : accent.primary,
    checks: accent.key === 'blue' || accent.key === 'green' ? '#5DB050' : accent.primary,
    serviceBubble: 'rgba(0,0,0,0.22)',
    serviceText: '#FFFFFF',
    inputBackground: '#FFFFFF',
    fab: accent.primary,
    danger: '#E53935',
    online: accent.primary,
    ripple: 'rgba(0,0,0,0.06)',
  };
}

/** Telegram assigns each user one of seven name colours inside groups. */
export const NAME_COLORS = ['#E17076', '#7BC862', '#E5A64E', '#65AADD', '#A695E7', '#EE7AAE', '#6EC9CB'];

export function colorForId(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return NAME_COLORS[hash % NAME_COLORS.length];
}

export const TEXT_SIZE_MIN = 12;
export const TEXT_SIZE_MAX = 24;
export const TEXT_SIZE_DEFAULT = 16;
