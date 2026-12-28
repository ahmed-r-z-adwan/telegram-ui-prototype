/**
 * Colour palettes taken from Telegram for Android 12.2.0 (open source,
 * github.com/DrKLO/Telegram, commit 17b771e): the default "Blue" day theme
 * (ThemeColors.java defaults) and the default "Dark Blue" night theme
 * (darkblue.attheme). Accent colours are the first options of Telegram's
 * accent picker. See docs/VISUAL_REFERENCE.md.
 */
import type { AccentKey, ThemeMode } from '../models/types';

export interface Accent {
  key: AccentKey;
  label: string;
  /** Buttons, links, FAB, checkboxes, unread online status. */
  primary: string;
  /** Light theme app bar. */
  header: string;
  /** Floating action button in the light theme. */
  fab: string;
  /** Accent in the dark theme (links, badges, buttons). */
  primaryDark: string;
  /** Outgoing bubble in the light theme. */
  outBubbleLight: string;
  /** Outgoing bubble in the dark theme. */
  outBubbleDark: string;
}

export const ACCENTS: Accent[] = [
  // Blue = Telegram's untinted default theme.
  { key: 'blue', label: 'Blue', primary: '#3A95D5', header: '#527DA3', fab: '#65A9E0', primaryDark: '#64B5EF', outBubbleLight: '#EFFFDE', outBubbleDark: '#3E618A' },
  { key: 'cyan', label: 'Cyan', primary: '#2491AD', header: '#2491AD', fab: '#2491AD', primaryDark: '#43ACC7', outBubbleLight: '#E1F7F9', outBubbleDark: '#1E5862' },
  { key: 'green', label: 'Green', primary: '#239853', header: '#239853', fab: '#239853', primaryDark: '#52AC44', outBubbleLight: '#E5F8DA', outBubbleDark: '#2D5A36' },
  { key: 'violet', label: 'Violet', primary: '#7F63C3', header: '#7F63C3', fab: '#7F63C3', primaryDark: '#8366CC', outBubbleLight: '#EEE7FC', outBubbleDark: '#4B3B78' },
  { key: 'pink', label: 'Pink', primary: '#CE5E82', header: '#CE5E82', fab: '#CE5E82', primaryDark: '#CD5F93', outBubbleLight: '#FCE6EF', outBubbleDark: '#6B2D49' },
  { key: 'orange', label: 'Orange', primary: '#D28036', header: '#D28036', fab: '#D28036', primaryDark: '#D28036', outBubbleLight: '#FDEFDC', outBubbleDark: '#6E4420' },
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
  /** Big profile header (Contact, Group, Channel info, Settings). */
  profileHeader: string;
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
  /** Play button, quote bar and reaction pills inside outgoing bubbles. */
  outAccent: string;
  /** Sender name before the preview in the chat list ("Emma: ..."). */
  nameMessage: string;
  serviceBubble: string;
  serviceText: string;
  inputBackground: string;
  /** Popup menus and the reaction bar. */
  menu: string;
  /** Flash behind a message that was jumped to. */
  highlight: string;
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
      header: '#242D39',
      profileHeader: '#212D3B',
      headerText: '#FFFFFF',
      headerSubtext: 'rgba(219,242,255,0.49)',
      text: '#F5F5F5',
      textSecondary: '#7D8B99',
      separator: '#10171F',
      primary: accent.primaryDark,
      badge: accent.primaryDark,
      badgeMuted: '#3E5263',
      inBubble: '#232E3B',
      outBubble: accent.outBubbleDark,
      inBubbleText: '#FAFAFA',
      outBubbleText: '#FAFAFA',
      inTime: 'rgba(128,145,160,0.85)',
      outTime: accent.key === 'blue' ? '#8FBCDF' : '#B5C8D8',
      checks: accent.key === 'blue' ? '#87C7FF' : '#B5C8D8',
      outAccent: accent.key === 'blue' ? '#87C7FF' : '#D5E3EE',
      nameMessage: '#E9EEF4',
      serviceBubble: 'rgba(53,66,81,0.51)',
      serviceText: '#FFFFFF',
      inputBackground: '#212D3B',
      menu: '#243140',
      highlight: 'rgba(100,181,239,0.22)',
      fab: accent.key === 'blue' ? '#5FA3DE' : accent.primaryDark,
      danger: '#EF5B5B',
      online: accent.primaryDark,
      ripple: 'rgba(255,255,255,0.08)',
    };
  }
  return {
    mode,
    background: '#FFFFFF',
    sectionBackground: '#F0F0F0',
    header: accent.header,
    profileHeader: accent.key === 'blue' ? '#598FBA' : accent.header,
    headerText: '#FFFFFF',
    headerSubtext: '#D5E8F7',
    text: '#222222',
    textSecondary: '#8B8D8F',
    separator: '#D9D9D9',
    primary: accent.primary,
    badge: '#4ECC5E',
    badgeMuted: '#C6C9CC',
    inBubble: '#FFFFFF',
    outBubble: accent.outBubbleLight,
    inBubbleText: '#000000',
    outBubbleText: '#000000',
    inTime: '#A1AAB3',
    // Telegram's green time and ticks belong to the green bubble; other accents reuse the accent.
    outTime: accent.key === 'blue' || accent.key === 'green' ? '#70B15C' : accent.primary,
    checks: accent.key === 'blue' || accent.key === 'green' ? '#5DB050' : accent.primary,
    outAccent: accent.key === 'blue' || accent.key === 'green' ? '#55AB4F' : accent.primary,
    nameMessage: accent.key === 'blue' ? '#3C7EB0' : accent.primary,
    serviceBubble: 'rgba(0,0,0,0.22)',
    serviceText: '#FFFFFF',
    inputBackground: '#FFFFFF',
    menu: '#FFFFFF',
    highlight: 'rgba(58,149,213,0.26)',
    fab: accent.fab,
    danger: '#E53935',
    online: accent.primary,
    ripple: 'rgba(0,0,0,0.06)',
  };
}

/**
 * Telegram gives each user one of seven colours: red, orange, violet, green,
 * cyan, blue, pink. Avatars use the light version, sender names in groups the
 * darker one (Telegram 12.2.0 avatar_background* and avatar_nameInMessage*).
 */
export const AVATAR_COLORS = ['#FF845E', '#FEBB5B', '#B694F9', '#9AD164', '#5BCBE3', '#5CAFFA', '#FF8AAC'];
export const NAME_COLORS = ['#CC5049', '#D67722', '#955CDB', '#40A920', '#309EBA', '#368AD1', '#C7508B'];

function colorIndex(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash % AVATAR_COLORS.length;
}

/** Avatar / icon background colour for an ID. */
export function colorForId(id: string): string {
  return AVATAR_COLORS[colorIndex(id)];
}

/** Sender-name colour in group chats; same index as the avatar colour. */
export function nameColorForId(id: string): string {
  return NAME_COLORS[colorIndex(id)];
}

export const TEXT_SIZE_MIN = 12;
export const TEXT_SIZE_MAX = 24;
export const TEXT_SIZE_DEFAULT = 16;
