import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { profile } from '@/content/profile';
import { colors, fonts, layout, radius } from '@/theme';
import { Magnetic, data } from './motion';
import { TextPressure } from './TextPressure';
import { Button, Container, useBreakpoint } from './ui';

const REQUEST = 'POST /api/v1/auctions/1001/bids';

// entrance order after the intro: data-hero="1" first, "6" last (timings in +html.tsx)
const enter = (step: number) => data({ hero: String(step) });

// a stylised request/response, the kind of thing I spend my days on
function TerminalCard() {
  const blink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(blink, { toValue: 0, duration: 520, useNativeDriver: true }),
      Animated.timing(blink, { toValue: 1, duration: 520, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [blink]);

  const line = (parts: [string, string][]) => (
    <Text style={styles.code}>{parts.map(([text, color], i) => <Text key={i} style={{ color }}>{text}</Text>)}</Text>
  );

  return (
    <View style={styles.terminal}>
      <View style={styles.terminalBar}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((color) => <View key={color} style={[styles.dot, { backgroundColor: color }]} />)}
        <Text style={styles.terminalTitle}>auction-platform-api</Text>
      </View>
      <View style={styles.terminalBody}>
        {line([['$ ', colors.textDim], ['curl -X ', colors.text], [REQUEST, colors.accent]])}
        {line([['  -H ', colors.text], ['"Idempotency-Key: 7f3c…"', colors.live]])}
        {line([['  -d ', colors.text], ['\'{"amount": 147000000}\'', colors.live]])}
        <View style={{ height: 12 }} />
        {line([['HTTP/1.1 ', colors.textDim], ['201 Created', colors.live], ['  ·  38 ms', colors.textDim]])}
        {line([['{', colors.textMuted]])}
        {line([['  "status": ', colors.info], ['"live"', colors.warn], [',', colors.textMuted]])}
        {line([['  "currentPrice": ', colors.info], ['147000000', colors.accent], [',', colors.textMuted]])}
        {line([['  "minimumNextBid": ', colors.info], ['147500000', colors.accent], [',', colors.textMuted]])}
        {line([['  "youAreHighest": ', colors.info], ['true', colors.live], [',', colors.textMuted]])}
        {line([['  "extended": ', colors.info], ['false', colors.live]])}
        <Text style={styles.code}>
          <Text style={{ color: colors.textMuted }}>{'}'}</Text>
        </Text>
        <Animated.View style={[styles.cursor, { opacity: blink }]} />
      </View>
    </View>
  );
}

export function Hero({ onExplore, onContact }: { onExplore: () => void; onContact: () => void }) {
  const { isPhone, isDesktop, width } = useBreakpoint();
  const size = isPhone ? Math.max(34, Math.min(46, width / 9)) : isDesktop ? 60 : 50;
  const nameWidth = Math.min(width, layout.maxWidth) - (isPhone ? 40 : 64);

  return (
    <View style={styles.wrap}>
      {/* slow ember glow behind the hero (CSS, web only) */}
      <View style={styles.glow} pointerEvents="none" {...data({ fx: 'glow' })} />

      <Container style={{ paddingTop: isPhone ? 40 : 72 }}>
        <View style={[styles.row, !isDesktop && { flexDirection: 'column', alignItems: 'stretch' }]}>
          <View style={styles.left}>
            <View style={styles.badge} {...enter(1)}>
              <View style={styles.liveDot} {...data({ fx: 'pulse' })} />
              <Text style={styles.badgeText}>{profile.availability}</Text>
            </View>

            <Text style={styles.kicker} {...enter(1)}>{profile.name} · {profile.role} · {profile.location}</Text>

            <Text role="heading" aria-level={1} accessibilityLabel={`${profile.name}, ${profile.role}. ${profile.headline.join(' ')}`} style={[styles.title, { fontSize: size, lineHeight: size * 1.02 }]} {...enter(2)}>
              {profile.headline[0]} {profile.headline[1]} <Text style={{ color: colors.accent }}>{profile.headline[2]}</Text>
            </Text>

            <Text style={styles.intro} {...enter(3)}>{profile.intro}</Text>

            <View style={styles.ctas} {...enter(4)}>
              <Magnetic><Button label="Explore work" icon="arrow-down" onPress={onExplore} /></Magnetic>
              <Magnetic><Button label="Let’s talk" icon="chatbubble-ellipses-outline" variant="outline" onPress={onContact} /></Magnetic>
            </View>
          </View>

          <View style={[styles.right, !isDesktop && { width: '100%', maxWidth: '100%', marginTop: 40 }]} {...enter(3)}>
            <TerminalCard />
          </View>
        </View>
      </Container>

      {/* the signature: a giant name that reacts to the cursor */}
      <Container style={{ marginTop: isPhone ? 48 : 72 }}>
        <View {...enter(5)}>
          <TextPressure text="Imron" width={nameWidth} />
        </View>
        <View style={[styles.under, isPhone && { flexDirection: 'column', alignItems: 'flex-start' }]} {...enter(6)}>
          <Text style={styles.underText}>Crafting backends people can rely on.</Text>
          <View style={styles.scroll}>
            <Text style={styles.scrollText}>Scroll</Text>
            <View style={styles.scrollLine} {...data({ fx: 'scrollline' })} />
          </View>
        </View>
      </Container>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', paddingBottom: 40 },
  glow: { position: 'absolute', top: -120, left: '50%', width: 760, height: 520, marginLeft: -380 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 48 },
  left: { flex: 1.25 },
  right: { flex: 1, maxWidth: 500 },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgElevated, marginBottom: 24 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.live },
  badgeText: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13 },
  kicker: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13.5, letterSpacing: 2.2, textTransform: 'uppercase', marginBottom: 16 },
  title: { color: colors.text, fontFamily: fonts.display, letterSpacing: -1.6, textTransform: 'uppercase' },
  intro: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 18, lineHeight: 29, marginTop: 24, maxWidth: 560 },
  ctas: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 30 },
  terminal: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.codeBg, overflow: 'hidden' },
  terminalBar: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.bgElevated },
  dot: { width: 11, height: 11, borderRadius: 6 },
  terminalTitle: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, marginLeft: 10 },
  terminalBody: { padding: 20 },
  code: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 21, color: colors.text },
  cursor: { width: 8, height: 16, backgroundColor: colors.accent, marginTop: 6 },
  under: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginTop: 18, paddingTop: 18, borderTopWidth: 1, borderTopColor: colors.border },
  underText: { color: colors.textMuted, fontFamily: fonts.displayMedium, fontSize: 18 },
  scroll: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  scrollText: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' },
  scrollLine: { width: 1, height: 28, backgroundColor: colors.border, overflow: 'hidden' },
});
