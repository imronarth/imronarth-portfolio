import { Platform } from 'react-native';

export const colors = {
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
  accentSoft: 'rgba(255, 122, 26, 0.12)',
  accentBorder: 'rgba(255, 122, 26, 0.35)',
  onAccent: '#140A02',
  live: '#3DDC97',
  warn: '#FFC857',
  danger: '#FF6B6B',
  info: '#6CB4FF',
};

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
