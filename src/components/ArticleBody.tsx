import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { parseInline, type Block } from '@/lib/markdown';
import { colors, fonts, radius } from '@/theme';

function Rich({ text, style }: { text: string; style?: object }) {
  return (
    <Text style={[styles.p, style]}>
      {parseInline(text).map((part, i) => (
        <Text key={i} style={part.bold ? styles.bold : part.code ? styles.inlineCode : undefined}>{part.text}</Text>
      ))}
    </Text>
  );
}

export function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <View style={{ gap: 18 }}>
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'h2':
            return <Text key={i} role="heading" aria-level={2} style={styles.h2}>{block.text}</Text>;
          case 'h3':
            return <Text key={i} role="heading" aria-level={3} style={styles.h3}>{block.text}</Text>;
          case 'p':
            return <Rich key={i} text={block.text} />;
          case 'callout':
            return (
              <View key={i} style={styles.callout}>
                <Rich text={block.text} style={{ color: colors.text }} />
              </View>
            );
          case 'ul':
          case 'ol':
            return (
              <View key={i} style={{ gap: 10 }}>
                {block.items.map((item, n) => (
                  <View key={n} style={styles.listRow}>
                    <Text style={styles.marker}>{block.type === 'ol' ? `${n + 1}.` : '▸'}</Text>
                    <Rich text={item} style={{ flex: 1 }} />
                  </View>
                ))}
              </View>
            );
          case 'code':
            return (
              <View key={i} style={styles.codeBlock}>
                {block.lang ? <Text style={styles.codeLang}>{block.lang}</Text> : null}
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  <Text style={styles.code} selectable>{block.code}</Text>
                </ScrollView>
              </View>
            );
        }
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  p: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 17, lineHeight: 29 },
  bold: { color: colors.text, fontFamily: fonts.bodySemiBold },
  inlineCode: { fontFamily: fonts.mono, fontSize: 15, color: colors.accent, backgroundColor: colors.bgElevated },
  h2: { color: colors.text, fontFamily: fonts.display, fontSize: 27, lineHeight: 33, letterSpacing: -0.5, marginTop: 22 },
  h3: { color: colors.text, fontFamily: fonts.display, fontSize: 20, lineHeight: 27, marginTop: 8 },
  callout: { borderLeftWidth: 3, borderLeftColor: colors.accent, backgroundColor: colors.accentSoft, padding: 18, borderRadius: radius.sm },
  listRow: { flexDirection: 'row', gap: 12, paddingLeft: 4 },
  marker: { color: colors.accent, fontFamily: fonts.mono, fontSize: 14, lineHeight: 29, minWidth: 18 },
  codeBlock: { borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.codeBg, padding: 18 },
  codeLang: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 },
  code: { color: colors.text, fontFamily: fonts.mono, fontSize: 13.5, lineHeight: 22 },
});
