/**
 * Colour palettes taken from Telegram for Android 13.4.6 (open source,
 * github.com/DrKLO/Telegram, commit 4a0740d): the default "Blue" day theme
 * (ThemeColors.java defaults) and the default "Dark Blue" night theme
 * (darkblue.attheme). The other accents and their gradient bubbles come from
 * Telegram's own accent presets (Theme.java). See docs/VISUAL_REFERENCE.md.
 */
import type { AccentKey, ThemeMode } from '../models/types';

/** Top and bottom colour of outgoing bubbles, across the whole screen. */
export type Gradient = readonly [string, string];

export interface Accent {
  key: AccentKey;
  label: string;
  /** Buttons, links and switches in the light theme. */
  primary: string;
  /** Accent in the dark theme (links, badges, buttons). */
  primaryDark: string;
  /** Flat outgoing bubble, or the average colour of the gradient. */
  outBubbleLight: string;
  outBubbleDark: string;
  gradientLight?: Gradient;
  gradientDark?: Gradient;
}

export const ACCENTS: Accent[] = [
  // Blue = Telegram's untinted default theme with flat bubbles.
  { key: 'blue', label: 'Blue', primary: '#229AF0', primaryDark: '#64B5EF', outBubbleLight: '#EFFFDE', outBubbleDark: '#3E618A' },
  { key: 'cyan', label: 'Cyan', primary: '#2491AD', primaryDark: '#43ACC7', outBubbleLight: '#52A1D9', outBubbleDark: '#267186', gradientLight: ['#6580DC', '#3EC1D6'], gradientDark: ['#31818B', '#1B6080'] },
  { key: 'green', label: 'Green', primary: '#239853', primaryDark: '#52AC44', outBubbleLight: '#4AB059', outBubbleDark: '#396738', gradientLight: ['#28A359', '#6BBC59'], gradientDark: ['#4A7034', '#275D3B'] },
  { key: 'violet', label: 'Violet', primary: '#7F63C3', primaryDark: '#9A80DE', outBubbleLight: '#9A6BB3', outBubbleDark: '#7F55A1', gradientLight: ['#6C6DD2', '#C86994'], gradientDark: ['#9D5C99', '#604DA8'] },
  { key: 'pink', label: 'Pink', primary: '#CE5E82', primaryDark: '#D9709F', outBubbleLight: '#D1645C', outBubbleDark: '#9B4974', gradientLight: ['#C95870', '#D87047'], gradientDark: ['#9D5C99', '#99354E'] },
  { key: 'orange', label: 'Orange', primary: '#D28036', primaryDark: '#D98C46', outBubbleLight: '#D37B58', outBubbleDark: '#A34D3A', gradientLight: ['#CB5481', '#DBA12F'], gradientDark: ['#AD6426', '#99354E'] },
];

export function getAccent(key: AccentKey): Accent {
  return ACCENTS.find((a) => a.key === key) ?? ACCENTS[0];
}

export interface Palette {
  mode: ThemeMode;
  /** Chat list and other plain lists; also the cards on grey screens. */
  background: string;
  /** Grey screens that hold cards (settings, profiles, contacts). */
  sectionBackground: string;
  /** Solid bar colour, used where nothing scrolls underneath. */
  header: string;
  headerText: string;
  headerSubtext: string;
  text: string;
  textSecondary: string;
  separator: string;
  primary: string;
  /** Filled round buttons and the send button. */
  button: string;
  badge: string;
  badgeMuted: string;
  /** Rounded search fields. */
  field: string;
  /** Floating glass: tint over the blur, hairline edge and shadow. */
  glass: string;
  glassChat: string;
  /** Search fields: a little lighter than the bars at night. */
  glassField: string;
  glassStroke: string;
  glassShadow: string;
  /** Selected tab of the glass bars: icon, label and the pill behind it. */
  tabSelected: string;
  tabPill: string;
  inBubble: string;
  outBubble: string;
  /** Set for accents whose outgoing bubbles share one gradient. */
  outGradient?: Gradient;
  inBubbleText: string;
  outBubbleText: string;
  inTime: string;
  outTime: string;
  checks: string;
  /** Read ticks in the chat list. */
  listChecks: string;
  /** Play button, quote bar and reaction pills inside outgoing bubbles. */
  outAccent: string;
  /** Sender name before the preview in the chat list ("Emma: ..."). */
  nameMessage: string;
  serviceBubble: string;
  serviceText: string;
  /** Icons and hint of the message field. */
  composerIcon: string;
  /** Popup menus, sheets and the reaction bar. */
  menu: string;
  /** Gap between the groups of a popup menu. */
  menuGap: string;
  /** Flash behind a message that was jumped to. */
  highlight: string;
  danger: string;
  online: string;
  ripple: string;
}

export function buildPalette(mode: ThemeMode, accentKey: AccentKey): Palette {
  const accent = getAccent(accentKey);
  const isBlue = accent.key === 'blue';
  if (mode === 'dark') {
    const soft = 'rgba(255,255,255,0.72)';
    return {
      mode,
      background: '#1D2733',
      sectionBackground: '#151E27',
      header: '#1D2733',
      headerText: '#FFFFFF',
      headerSubtext: '#7D8B99',
      text: '#F5F5F5',
      textSecondary: '#7D8B99',
      separator: 'rgba(0,0,0,0.32)',
      primary: accent.primaryDark,
      button: isBlue ? '#229AF0' : accent.primaryDark,
      badge: isBlue ? '#64B5EF' : accent.primaryDark,
      badgeMuted: '#3E5263',
      field: '#2A394B',
      glass: 'rgba(32,46,62,0.85)',
      glassChat: 'rgba(35,49,65,0.82)',
      glassField: 'rgba(46,57,71,0.86)',
      glassStroke: 'rgba(255,255,255,0.05)',
      glassShadow: '0px 1px 5px rgba(0,0,0,0.22)',
      tabSelected: isBlue ? '#2E9BE8' : accent.primaryDark,
      tabPill: withAlpha(isBlue ? '#2E9BE8' : accent.primaryDark, 0.16),
      inBubble: '#232E3B',
      outBubble: accent.outBubbleDark,
      outGradient: accent.gradientDark,
      inBubbleText: '#FAFAFA',
      outBubbleText: '#FAFAFA',
      inTime: 'rgba(128,145,160,0.85)',
      outTime: isBlue ? '#8FBCDF' : soft,
      checks: isBlue ? '#87C7FF' : '#FFFFFF',
      listChecks: accent.primaryDark,
      outAccent: isBlue ? '#87C7FF' : '#FFFFFF',
      nameMessage: '#E9EEF4',
      serviceBubble: 'rgba(53,66,81,0.62)',
      serviceText: '#FFFFFF',
      composerIcon: '#8595A5',
      menu: '#283848',
      menuGap: '#1E2B38',
      highlight: withAlpha(accent.primaryDark, 0.22),
      danger: '#EE686F',
      online: accent.primaryDark,
      ripple: 'rgba(255,255,255,0.08)',
    };
  }
  return {
    mode,
    background: '#FFFFFF',
    sectionBackground: '#F1F1F3',
    header: '#FFFFFF',
    headerText: '#1A1D21',
    headerSubtext: '#79817E',
    text: '#1A1D21',
    textSecondary: '#808384',
    separator: '#E4E5E7',
    primary: isBlue ? '#298ACF' : accent.primary,
    button: accent.primary,
    badge: accent.primary,
    badgeMuted: '#BEC3C7',
    field: '#F0F2F4',
    glass: 'rgba(255,255,255,0.85)',
    glassChat: 'rgba(255,255,255,0.82)',
    glassField: 'rgba(255,255,255,0.85)',
    glassStroke: 'rgba(0,0,0,0.07)',
    glassShadow: '0px 1px 6px rgba(0,0,0,0.13)',
    tabSelected: isBlue ? '#0D7FCF' : accent.primary,
    tabPill: withAlpha(accent.primary, 0.12),
    inBubble: '#FFFFFF',
    outBubble: accent.outBubbleLight,
    outGradient: accent.gradientLight,
    inBubbleText: '#000000',
    outBubbleText: isBlue ? '#000000' : '#FFFFFF',
    inTime: '#A1AAB3',
    outTime: isBlue ? '#70B15C' : 'rgba(255,255,255,0.82)',
    checks: isBlue ? '#5DB050' : '#FFFFFF',
    listChecks: isBlue ? '#46AA36' : accent.primary,
    outAccent: isBlue ? '#55AB4F' : '#FFFFFF',
    nameMessage: '#424449',
    serviceBubble: 'rgba(0,0,0,0.22)',
    serviceText: '#FFFFFF',
    composerIcon: '#8E959B',
    menu: '#FFFFFF',
    menuGap: '#F1F1F3',
    highlight: withAlpha(accent.primary, 0.24),
    danger: '#E53935',
    online: isBlue ? '#298ACF' : accent.primary,
    ripple: 'rgba(0,0,0,0.06)',
  };
}

/** "#229AF0" with an opacity, for tints and fades. */
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${alpha})`;
}

/**
 * Telegram gives each user one of seven colours: red, orange, violet, green,
 * cyan, blue, pink. Avatars use the light version, sender names in groups the
 * darker one (Telegram avatar_background* and avatar_nameInMessage*).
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
