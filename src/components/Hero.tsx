import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { profile } from '@/content/profile';
import { colors, fonts, radius } from '@/theme';
import { Button, Container, useBreakpoint } from './ui';

const REQUEST = 'POST /api/v1/auctions/1001/bids';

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
  const size = isPhone ? Math.max(40, Math.min(56, width / 7.4)) : isDesktop ? 84 : 64;

  return (
    <Container style={[styles.hero, { paddingTop: isPhone ? 48 : 88 }]}>
      <View style={[styles.row, !isDesktop && { flexDirection: 'column' }]}>
        {/* no entrance fade: the static HTML must show the hero before JavaScript runs */}
        <View style={styles.left}>
          <View style={styles.badge}>
            <View style={styles.liveDot} />
            <Text style={styles.badgeText}>{profile.availability}</Text>
          </View>

          <Text style={styles.kicker}>{profile.name} · {profile.role}</Text>

          <Text role="heading" aria-level={1} style={[styles.title, { fontSize: size, lineHeight: size * 0.98 }]}>
            {profile.headline[0]}{'\n'}{profile.headline[1]}{'\n'}
            <Text style={{ color: colors.accent }}>{profile.headline[2]}</Text>
          </Text>

          <Text style={styles.intro}>{profile.intro}</Text>

          <View style={styles.ctas}>
            <Button label="Explore work" icon="arrow-down" onPress={onExplore} />
            <Button label="Let’s talk" icon="chatbubble-ellipses-outline" variant="outline" onPress={onContact} />
          </View>

          <View style={styles.meta}>
            <Text style={styles.metaText}>Currently <Text style={styles.metaStrong}>{profile.employer}</Text></Text>
            <Text style={styles.metaText}>Based in <Text style={styles.metaStrong}>{profile.location}</Text></Text>
          </View>
        </View>

        <View style={[styles.right, !isDesktop && { width: '100%', marginTop: 48 }]}>
          <TerminalCard />
        </View>
      </View>

      <Text style={styles.scroll}>Scroll ↓</Text>
    </Container>
  );
}

const styles = StyleSheet.create({
  hero: { paddingBottom: 56 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 48 },
  left: { flex: 1.25 },
  right: { flex: 1, maxWidth: 520 },
  badge: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.bgElevated, marginBottom: 28 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.live },
  badgeText: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13 },
  kicker: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 14, letterSpacing: 2.2, textTransform: 'uppercase', marginBottom: 18 },
  title: { color: colors.text, fontFamily: fonts.display, letterSpacing: -2, textTransform: 'uppercase' },
  intro: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 18, lineHeight: 29, marginTop: 28, maxWidth: 560 },
  ctas: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 34 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 28, rowGap: 6, marginTop: 34 },
  metaText: { color: colors.textDim, fontFamily: fonts.body, fontSize: 14 },
  metaStrong: { color: colors.textMuted, fontFamily: fonts.bodyMedium },
  terminal: { borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.codeBg, overflow: 'hidden' },
  terminalBar: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.bgElevated },
  dot: { width: 11, height: 11, borderRadius: 6 },
  terminalTitle: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, marginLeft: 10 },
  terminalBody: { padding: 20 },
  code: { fontFamily: fonts.mono, fontSize: 13, lineHeight: 21, color: colors.text },
  cursor: { width: 8, height: 16, backgroundColor: colors.accent, marginTop: 6 },
  scroll: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, letterSpacing: 2, marginTop: 64, textTransform: 'uppercase' },
});
