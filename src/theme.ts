import { Appearance, Platform } from 'react-native';

export type ThemeName = 'dark' | 'light';

const dark = {
  bg: '#08090B',
  bgElevated: '#0E1013',
  card: '#121418',
  cardHover: '#171A1F',
  border: '#1F2329',
  borderStrong: '#2C3138',
  text: '#ECEDEE',
  textMuted: '#A1A7AE',
  textDim: '#6C727A',
  accent: '#FF7A1A',
  accentHover: '#FF8D3A',
  accentSoft: 'rgba(255, 122, 26, 0.12)',
  accentBorder: 'rgba(255, 122, 26, 0.35)',
  onAccent: '#140A02',
  live: '#3DDC97',
  warn: '#FFC857',
  danger: '#FF6B6B',
  info: '#6CB4FF',
  codeBg: '#0B0D10',
  navBg: 'rgba(8, 9, 11, 0.82)',
  overlay: 'rgba(11, 13, 16, 0.92)',
};

// darker accent and status colours keep text contrast at 4.5:1 or better on light surfaces
const light: typeof dark = {
  bg: '#F7F6F3',
  bgElevated: '#EFEDE8',
  card: '#FFFFFF',
  cardHover: '#FBFAF7',
  border: '#E3E0D9',
  borderStrong: '#D2CEC5',
  text: '#16181C',
  textMuted: '#4A5058',
  textDim: '#6E747D',
  accent: '#C2540A',
  accentHover: '#A84708',
  accentSoft: 'rgba(194, 84, 10, 0.08)',
  accentBorder: 'rgba(194, 84, 10, 0.35)',
  onAccent: '#FFFFFF',
  live: '#0F8A5F',
  warn: '#9A5B00',
  danger: '#C93535',
  info: '#1D64C2',
  codeBg: '#F1EFEA',
  navBg: 'rgba(247, 246, 243, 0.86)',
  overlay: 'rgba(247, 246, 243, 0.94)',
};

export const palettes = { dark, light };

type Colors = typeof dark;
const cssName = (key: string) => `--c-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

// On the web every colour is a CSS variable, so switching theme is one attribute on <html>:
// no re-render, and the statically rendered HTML is right before any JavaScript runs.
// Native apps follow the system setting at launch.
export const colors: Colors = Platform.OS === 'web'
  ? (Object.fromEntries(Object.keys(dark).map((key) => [key, `var(${cssName(key)})`])) as Colors)
  : palettes[Appearance.getColorScheme() === 'light' ? 'light' : 'dark'];

const declarations = (palette: Colors) => Object.entries(palette).map(([key, value]) => `${cssName(key)}:${value}`).join(';');

// dark by default; light when chosen, or when the system prefers it and nothing was chosen
export const themeCss = [
  `:root{${declarations(dark)};color-scheme:dark}`,
  `:root[data-theme="light"]{${declarations(light)};color-scheme:light}`,
  `@media (prefers-color-scheme: light){:root:not([data-theme]){${declarations(light)};color-scheme:light}}`,
].join('\n');

export const fonts = {
  display: 'SpaceGrotesk_700Bold',
  displayMedium: 'SpaceGrotesk_500Medium',
  body: 'Inter_400Regular',
  bodyMedium: 'Inter_500Medium',
  bodySemiBold: 'Inter_600SemiBold',
  mono: Platform.select({
    web: 'ui-monospace, "SF Mono", "Cascadia Code", Menlo, Consolas, monospace',
    ios: 'Menlo',
    default: 'monospace',
  }),
};

export const layout = {
  maxWidth: 1120,
  narrow: 720,
  // below this the layout stacks into one column
  tablet: 760,
  desktop: 1024,
};

export const radius = { sm: 8, md: 14, lg: 20, pill: 999 };
