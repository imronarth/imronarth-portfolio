import Ionicons from '@expo/vector-icons/Ionicons';
import Constants from 'expo-constants';
import { Link } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import { profile } from '@/content/profile';
import { colors, fonts, layout, radius } from '@/theme';
import { Reveal, SplitHeading } from './motion';

export type IconName = ComponentProps<typeof Ionicons>['name'];

// react-native-web reports hover on Pressable; the native types do not know about it
type PressState = { pressed: boolean; hovered?: boolean };

// Static rendering has no window, so pages are pre-rendered at a desktop size. The first browser
// render must match that HTML (or React discards it), so the real size is used from the second
// render on. Native apps use the real size straight away.
const SERVER_VIEWPORT = { width: 1280, height: 800 };

export function useViewport() {
  const real = useWindowDimensions();
  const [hydrated, setHydrated] = useState(Platform.OS !== 'web');
  useEffect(() => setHydrated(true), []);
  return hydrated ? { width: real.width, height: real.height } : SERVER_VIEWPORT;
}

export function useBreakpoint() {
  const { width } = useViewport();
  return { width, isPhone: width < layout.tablet, isDesktop: width >= layout.desktop };
}

export function Container({ children, style, narrow }: { children: ReactNode; style?: StyleProp<ViewStyle>; narrow?: boolean }) {
  const { isPhone } = useBreakpoint();
  return (
    <View style={[styles.container, { maxWidth: narrow ? layout.narrow : layout.maxWidth, paddingHorizontal: isPhone ? 20 : 32 }, style]}>
      {children}
    </View>
  );
}

export function SectionHeader({ index, eyebrow, title, intro }: { index?: string; eyebrow: string; title: string; intro?: string }) {
  const { isPhone } = useBreakpoint();
  return (
    <Reveal style={styles.sectionHeader}>
      <Text style={styles.eyebrow}>
        {index ? <Text style={styles.eyebrowIndex}>{index} </Text> : null}
        {eyebrow}
      </Text>
      <SplitHeading text={title} style={[styles.h2, isPhone && { fontSize: 34, lineHeight: 38 }]} />
      {intro ? <Text style={styles.sectionIntro}>{intro}</Text> : null}
    </Reveal>
  );
}

export function Tag({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'accent' }) {
  return (
    <View style={[styles.tag, tone === 'accent' && styles.tagAccent]}>
      <Text style={[styles.tagText, tone === 'accent' && { color: colors.accent }]}>{children}</Text>
    </View>
  );
}

export function TagList({ items, tone }: { items: readonly string[]; tone?: 'default' | 'accent' }) {
  return (
    <View style={styles.tagList}>
      {items.map((item) => <Tag key={item} tone={tone}>{item}</Tag>)}
    </View>
  );
}

const isExternal = (href: string) => /^(https?:|mailto:|tel:)/.test(href) || href.endsWith('.pdf');

// the site is served from a subpath (GitHub Pages project site); router links add it themselves,
// plain file links such as the CV need it added
const BASE_URL = (Constants.expoConfig?.experiments?.baseUrl ?? '').replace(/\/+$/, '');
const withBase = (href: string) => (href.startsWith('/') ? `${BASE_URL}${href}` : href);

async function openExternal(href: string) {
  if (href.startsWith('mailto:') || href.startsWith('tel:')) return Linking.openURL(href);
  // files such as the CV are served by the website, so the app opens them from there
  const url = href.startsWith('/') ? `${profile.siteUrl}${href}` : href;
  return WebBrowser.openBrowserAsync(url);
}

// One link component for every destination: app routes use the router (and render <a> on web),
// external URLs and files open in a new tab on web and in the in-app browser on a phone.
export function AppLink({ href, children, style, accessibilityLabel, download }: {
  href: string;
  children: ReactNode | ((state: PressState) => ReactNode);
  style?: StyleProp<ViewStyle> | ((state: PressState) => StyleProp<ViewStyle>);
  accessibilityLabel?: string;
  download?: boolean;
}) {
  const resolve = (state: PressState) => ({
    style: typeof style === 'function' ? style(state) : style,
    children: typeof children === 'function' ? children(state) : children,
  });

  // <Link asChild> spreads the child's style into an object: a style *function* is dropped and an
  // array becomes {0: …, 1: …}. So router links track hover and press themselves and pass one
  // flattened style object.
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);

  if (!isExternal(href)) {
    const resolved = resolve({ hovered, pressed });
    return (
      <Link href={href as never} asChild>
        <Pressable
          accessibilityLabel={accessibilityLabel}
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          onPressIn={() => setPressed(true)}
          onPressOut={() => setPressed(false)}
          style={StyleSheet.flatten(resolved.style)}
        >
          {resolved.children}
        </Pressable>
      </Link>
    );
  }

  if (Platform.OS === 'web') {
    const newTab = !href.startsWith('mailto:');
    // react-native-web renders a Pressable with href as a real <a> element
    const anchor = { href: withBase(href), hrefAttrs: { target: newTab ? '_blank' : undefined, rel: newTab ? 'noopener' : undefined, download: download ? '' : undefined } };
    return (
      <Pressable {...(anchor as object)} accessibilityLabel={accessibilityLabel} style={(state) => resolve(state as PressState).style}>
        {(state) => resolve(state as PressState).children}
      </Pressable>
    );
  }

  return (
    <Pressable accessibilityLabel={accessibilityLabel} onPress={() => openExternal(href)} style={(state) => resolve(state as PressState).style}>
      {(state) => resolve(state as PressState).children}
    </Pressable>
  );
}

type ButtonProps = {
  label: string;
  icon?: IconName;
  variant?: 'primary' | 'outline' | 'ghost';
  href?: string;
  onPress?: () => void;
  disabled?: boolean;
  download?: boolean;
  small?: boolean;
};

export function Button({ label, icon, variant = 'primary', href, onPress, disabled, download, small }: ButtonProps) {
  const style = ({ hovered, pressed }: PressState) => [
    styles.button,
    small && styles.buttonSmall,
    variant === 'primary' && styles.buttonPrimary,
    variant === 'outline' && styles.buttonOutline,
    variant === 'ghost' && styles.buttonGhost,
    hovered && (variant === 'primary' ? { backgroundColor: colors.accentHover } : { borderColor: colors.textDim, backgroundColor: colors.card }),
    pressed && { transform: [{ scale: 0.98 }] },
    disabled && { opacity: 0.5 },
  ];
  const color = variant === 'primary' ? colors.onAccent : colors.text;
  const content = (
    <>
      {icon ? <Ionicons name={icon} size={small ? 15 : 17} color={color} /> : null}
      <Text style={[styles.buttonText, small && { fontSize: 14 }, { color }]}>{label}</Text>
    </>
  );

  if (href) return <AppLink href={href} style={style} download={download}>{content}</AppLink>;
  return (
    <Pressable role="button" onPress={onPress} disabled={disabled} style={(state) => style(state as PressState)}>
      {content}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function IconBox({ name, size = 20, style }: { name: IconName; size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.iconBox, style]}>
      <Ionicons name={name} size={size} color={colors.accent} />
    </View>
  );
}

export function Body({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.body, style]}>{children}</Text>;
}

export const styles = StyleSheet.create({
  container: { width: '100%', alignSelf: 'center' },
  sectionHeader: { marginBottom: 36, gap: 14 },
  eyebrow: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 2.4, textTransform: 'uppercase' },
  eyebrowIndex: { color: colors.accent, fontFamily: fonts.mono },
  h2: { color: colors.text, fontFamily: fonts.display, fontSize: 48, lineHeight: 52, letterSpacing: -1.2, textTransform: 'uppercase' },
  sectionIntro: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 17, lineHeight: 27, maxWidth: 640 },
  tagList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgElevated },
  tagAccent: { borderColor: colors.accentBorder, backgroundColor: colors.accentSoft },
  tagText: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 12.5 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, paddingHorizontal: 22, paddingVertical: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: 'transparent' },
  buttonSmall: { paddingHorizontal: 16, paddingVertical: 10 },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonOutline: { borderColor: colors.borderStrong },
  buttonGhost: {},
  buttonText: { fontFamily: fonts.bodySemiBold, fontSize: 15 },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 24 },
  iconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accentBorder },
  body: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 16, lineHeight: 26 },
});
