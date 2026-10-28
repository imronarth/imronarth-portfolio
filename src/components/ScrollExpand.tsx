import { useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { profile } from '@/content/profile';
import { colors, fonts, layout } from '@/theme';
import { data } from './motion';
import { NAV_HEIGHT } from './NavBar';
import { useViewport } from './ui';

// "Scroll to expand": the stage pins under the navigation while a card grows from a small
// frame to the full screen, the title splits apart and the philosophy fades in.
// Driven by the page's scroll position, so it works on web and native alike.
export function ScrollExpand({ scrollY }: { scrollY: Animated.Value }) {
  const { width, height } = useViewport();
  const [top, setTop] = useState(0);
  const phone = width < layout.tablet;

  const stage = Math.max(480, height - NAV_HEIGHT);
  const travel = stage * 1.4;
  // 0 when the section reaches the navigation bar, `travel` when the effect is complete
  const local = Animated.subtract(scrollY, top - NAV_HEIGHT);
  const at = (input: number[], output: number[]) => local.interpolate({ inputRange: input.map((p) => p * travel), outputRange: output, extrapolate: 'clamp' });

  const pin = local.interpolate({ inputRange: [0, travel], outputRange: [0, travel], extrapolate: 'clamp' });
  const mediaWidth = at([0, 0.75], [phone ? width * 0.78 : Math.min(560, width * 0.42), width]);
  const mediaHeight = at([0, 0.75], [stage * (phone ? 0.5 : 0.56), stage]);
  const corner = at([0, 0.75], [28, 0]);
  const split = at([0, 0.7], [0, width * 0.55]);
  const titleOpacity = at([0, 0.45, 0.7], [1, 1, 0]);
  const quoteOpacity = at([0.55, 0.85], [0, 1]);
  const quoteLift = at([0.55, 0.85], [36, 0]);
  const scrim = at([0.35, 0.8], [0, 0.6]);
  const hint = at([0, 0.15], [1, 0]);
  const titleSize = phone ? 46 : Math.min(120, width * 0.09);

  return (
    <View onLayout={(event) => setTop(event.nativeEvent.layout.y)} style={{ height: stage + travel, overflow: 'hidden' }}>
      <Animated.View style={[styles.stage, { height: stage, transform: [{ translateY: pin }] }]}>
        <Animated.View style={[styles.media, { width: mediaWidth, height: mediaHeight, borderRadius: corner }]} {...data({ fx: 'media' })}>
          <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg, opacity: scrim }]} />
          <Animated.View style={[styles.quoteWrap, { opacity: quoteOpacity, transform: [{ translateY: quoteLift }] }]}>
            <Text style={styles.eyebrow}>The philosophy</Text>
            <Text style={[styles.quote, phone && { fontSize: 26, lineHeight: 34 }]}>“{profile.philosophy}”</Text>
            <Text style={styles.signature}>— {profile.name}</Text>
          </Animated.View>
        </Animated.View>

        <View style={styles.titleRow} pointerEvents="none">
          <Animated.Text style={[styles.title, { fontSize: titleSize, opacity: titleOpacity, transform: [{ translateX: Animated.multiply(split, -1) }] }]}>The</Animated.Text>
          <Animated.Text style={[styles.title, { fontSize: titleSize, opacity: titleOpacity, transform: [{ translateX: split }] }]}>Philosophy</Animated.Text>
        </View>

        <Animated.View style={[styles.hint, { opacity: hint }]} pointerEvents="none">
          <View style={styles.hintDot} {...data({ fx: 'pulse' })} />
          <Text style={styles.hintText}>Scroll to expand</Text>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: { width: '100%', alignItems: 'center', justifyContent: 'center' },
  media: { overflow: 'hidden', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  quoteWrap: { maxWidth: 900, paddingHorizontal: 28, gap: 20 },
  eyebrow: { color: colors.accent, fontFamily: fonts.mono, fontSize: 13, letterSpacing: 2.4, textTransform: 'uppercase' },
  quote: { color: colors.text, fontFamily: fonts.displayMedium, fontSize: 40, lineHeight: 50, letterSpacing: -0.8 },
  signature: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 15 },
  titleRow: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 18 },
  title: { color: colors.text, fontFamily: fonts.display, textTransform: 'uppercase', letterSpacing: -2 },
  hint: { position: 'absolute', bottom: 32, flexDirection: 'row', alignItems: 'center', gap: 10 },
  hintDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.accent },
  hintText: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' },
});
