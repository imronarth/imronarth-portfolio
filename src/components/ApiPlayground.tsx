import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { REPOS } from '@/content/projects';
import { API_URL, callApi, newIdempotencyKey, usingLiveApi, type ApiCall, type ApiResult } from '@/lib/api';
import { colors, fonts, radius } from '@/theme';
import { Body, Button, Container, SectionHeader, useBreakpoint } from './ui';

type Session = { token: string; source: ApiResult['source'] };

type Preset = {
  id: string;
  label: string;
  hint: string;
  method: 'GET' | 'POST';
  path: string;
  run: (helpers: { login: () => Promise<{ session: Session; result: ApiResult }> }) => Promise<ApiResult>;
};

const DEMO_BUYER = { email: 'sari@demo.test', password: 'demo-password' };

const get = (path: string) => callApi({ method: 'GET', path });

const PRESETS: Preset[] = [
  {
    id: 'live', label: 'List live auctions', hint: 'Ending soonest first, reserve price hidden',
    method: 'GET', path: '/api/v1/auctions?status=live&limit=3',
    run: () => get('/api/v1/auctions?status=live&limit=3'),
  },
  {
    id: 'detail', label: 'Auction detail', hint: 'Current price, minimum next bid, time left',
    method: 'GET', path: '/api/v1/auctions/1001',
    run: () => get('/api/v1/auctions/1001'),
  },
  {
    id: 'login', label: 'Log in as a buyer', hint: 'Returns an HS256 JWT',
    method: 'POST', path: '/api/v1/auth/login',
    run: async ({ login }) => (await login()).result,
  },
  {
    id: 'bid', label: 'Place a valid bid', hint: 'Logs in, reads the minimum, bids with an Idempotency-Key',
    method: 'POST', path: '/api/v1/auctions/1001/bids',
    run: async ({ login }) => {
      const { session } = await login();
      const auction = await get('/api/v1/auctions/1001');
      const amount = auction.data?.data?.minimumNextBid;
      const call: ApiCall = { method: 'POST', path: '/api/v1/auctions/1001/bids', body: { amount }, token: session.token, idempotencyKey: newIdempotencyKey() };
      return callApi(call);
    },
  },
  {
    id: 'lowbid', label: 'Try a bid that is too low', hint: 'See a 422 with the minimum in the error',
    // lot 1003 has no bids from the playground, so the answer is always the 422 and never "already highest"
    method: 'POST', path: '/api/v1/auctions/1003/bids',
    run: async ({ login }) => {
      const { session } = await login();
      return callApi({ method: 'POST', path: '/api/v1/auctions/1003/bids', body: { amount: 100_000_000 }, token: session.token });
    },
  },
  {
    id: 'history', label: 'Bid history', hint: 'Newest first, bidder names masked',
    method: 'GET', path: '/api/v1/auctions/1001/bids?limit=5',
    run: () => get('/api/v1/auctions/1001/bids?limit=5'),
  },
  {
    id: 'fleet', label: 'Fleet positions', hint: 'GPS telemetry: moving, idle or offline',
    method: 'GET', path: '/api/v1/fleet/vehicles',
    run: () => get('/api/v1/fleet/vehicles'),
  },
  {
    id: 'documents', label: 'Document archive', hint: 'Auto-numbered: 002/IT/MEMO/X/2026',
    method: 'GET', path: '/api/v1/documents?division=IT',
    run: () => get('/api/v1/documents?division=IT'),
  },
];

const statusColor = (status: number) => (status < 300 ? colors.live : status < 500 ? colors.warn : colors.danger);

// colour JSON tokens without a library: keys, strings, numbers and literals
function JsonView({ value }: { value: unknown }) {
  const json = JSON.stringify(value, null, 2) ?? '';
  const parts = json.split(/("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|\b-?\d+(?:\.\d+)?\b|\btrue\b|\bfalse\b|\bnull\b)/g);
  return (
    <Text style={styles.json} selectable>
      {parts.map((part, i) => {
        let color: string = colors.textMuted;
        if (/^".*"$/.test(part)) color = parts[i + 1]?.trimStart().startsWith(':') ? colors.info : colors.warn;
        else if (/^-?\d/.test(part)) color = colors.accent;
        else if (/^(true|false|null)$/.test(part)) color = colors.live;
        return <Text key={i} style={{ color }}>{part}</Text>;
      })}
    </Text>
  );
}

export function ApiPlayground() {
  const { isDesktop } = useBreakpoint();
  const [active, setActive] = useState(PRESETS[0].id);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const session = useRef<Session | null>(null);

  const login = async () => {
    const result = await callApi({ method: 'POST', path: '/api/v1/auth/login', body: DEMO_BUYER });
    session.current = { token: result.data?.accessToken, source: result.source };
    // show the request without the password
    return { session: session.current, result: { ...result, body: { ...DEMO_BUYER, password: '••••••••' } } };
  };

  const run = async (preset: Preset) => {
    setActive(preset.id);
    setLoading(true);
    try {
      let output = await preset.run({ login });
      // the live API went to sleep mid-session: the token is from the other mode, so log in again
      if (output.status === 401 && session.current && session.current.source !== output.source) {
        session.current = null;
        output = await preset.run({ login });
      }
      setResult(output);
    } finally {
      setLoading(false);
    }
  };

  const live = result ? result.source === 'live' : usingLiveApi();

  return (
    <Container>
      <SectionHeader
        index="07"
        eyebrow="Live API"
        title="Try the backend"
        intro="These buttons call my open-source Auction Platform API. Log in as a demo buyer, place a bid, break a rule and read the error. Every request is shown exactly as sent."
      />

      <View style={[styles.wrap, isDesktop && { flexDirection: 'row' }]}>
        <View style={[styles.presets, isDesktop && { width: 320 }]}>
          {PRESETS.map((preset) => {
            const selected = active === preset.id;
            return (
              <Pressable
                key={preset.id}
                onPress={() => run(preset)}
                disabled={loading}
                style={(state) => [styles.preset, selected && styles.presetActive, (state as { hovered?: boolean }).hovered && !selected && { backgroundColor: colors.cardHover }]}
              >
                <View style={styles.presetTop}>
                  <Text style={[styles.method, { color: preset.method === 'GET' ? colors.live : colors.warn }]}>{preset.method}</Text>
                  <Text style={styles.presetLabel}>{preset.label}</Text>
                </View>
                <Text style={styles.presetHint}>{preset.hint}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.console}>
          <View style={styles.consoleBar}>
            <View style={[styles.modeDot, { backgroundColor: live ? colors.live : colors.warn }]} />
            <Text style={styles.consoleMode}>
              {live ? `Live · ${API_URL?.replace(/^https?:\/\//, '')}` : 'Simulated · same data & rules, runs in your browser'}
            </Text>
          </View>

          {result ? (
            <View style={{ flex: 1 }}>
              <View style={styles.requestLine}>
                <Text style={[styles.method, { color: result.method === 'GET' ? colors.live : colors.warn }]}>{result.method}</Text>
                <Text style={styles.requestPath} selectable>{result.path}</Text>
              </View>
              {result.token || result.idempotencyKey || result.body !== undefined ? (
                <View style={styles.requestMeta}>
                  {result.token ? <Text style={styles.metaLine}>Authorization: Bearer {String(result.token).slice(0, 18)}…</Text> : null}
                  {result.idempotencyKey ? <Text style={styles.metaLine}>Idempotency-Key: {result.idempotencyKey}</Text> : null}
                  {result.body !== undefined ? <Text style={styles.metaLine}>{JSON.stringify(result.body)}</Text> : null}
                </View>
              ) : null}
              <View style={styles.statusLine}>
                <Text style={[styles.status, { color: statusColor(result.status) }]}>{result.status}</Text>
                <Text style={styles.metaLine}>{result.ms} ms · {result.source}</Text>
              </View>
              <ScrollView style={styles.responseScroll} nestedScrollEnabled>
                <JsonView value={result.data} />
              </ScrollView>
            </View>
          ) : (
            <View style={styles.empty}>
              <Ionicons name="terminal-outline" size={28} color={colors.textDim} />
              <Body style={{ textAlign: 'center', maxWidth: 320 }}>Pick a request on the left to send it and see the response.</Body>
              <Button label="Send first request" icon="play" small onPress={() => run(PRESETS[0])} />
            </View>
          )}

          {loading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.accent} />
              <Text style={styles.metaLine}>{usingLiveApi() ? 'Calling the live API (it may need a moment to wake up)…' : 'Sending…'}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.footer}>
        <Button label="API source code" icon="logo-github" variant="outline" href={REPOS.api} small />
        {API_URL ? <Button label="OpenAPI docs" icon="document-text-outline" variant="outline" href={`${API_URL}/docs`} small /> : null}
        <Button label="How the bidding engine works" icon="book-outline" variant="ghost" href="/articles/designing-a-bidding-engine" small />
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16, alignItems: 'stretch' },
  presets: { gap: 8 },
  preset: { padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, gap: 4 },
  presetActive: { borderColor: colors.accentBorder, backgroundColor: colors.accentSoft },
  presetTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  method: { fontFamily: fonts.mono, fontSize: 12, fontWeight: '700', minWidth: 38 },
  presetLabel: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 14.5, flexShrink: 1 },
  presetHint: { color: colors.textDim, fontFamily: fonts.body, fontSize: 12.5, marginLeft: 48 },
  console: { flex: 1, minHeight: 520, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: '#0B0D10', overflow: 'hidden' },
  consoleBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.bgElevated },
  modeDot: { width: 8, height: 8, borderRadius: 4 },
  consoleMode: { color: colors.textMuted, fontFamily: fonts.mono, fontSize: 12, flexShrink: 1 },
  requestLine: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingTop: 16 },
  requestPath: { color: colors.text, fontFamily: fonts.mono, fontSize: 13, flexShrink: 1 },
  requestMeta: { paddingHorizontal: 18, paddingTop: 8, gap: 2 },
  metaLine: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, lineHeight: 18 },
  statusLine: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  status: { fontFamily: fonts.mono, fontSize: 14, fontWeight: '700' },
  responseScroll: { maxHeight: 440, paddingHorizontal: 18, paddingVertical: 14 },
  json: { fontFamily: fonts.mono, fontSize: 12.5, lineHeight: 20 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 },
  loading: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, backgroundColor: 'rgba(11, 13, 16, 0.92)', borderTopWidth: 1, borderTopColor: colors.border },
  footer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 20 },
});
