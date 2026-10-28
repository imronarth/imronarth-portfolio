import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StyleSheet, Text, View } from 'react-native';
import { ArticleBody } from '@/components/ArticleBody';
import { Page } from '@/components/Page';
import { AppLink, Button, Card } from '@/components/ui';
import { articleBySlug, articles, formatDate } from '@/content/articles';
import { profile } from '@/content/profile';
import { colors, fonts } from '@/theme';
import NotFound from '../+not-found';

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export function generateMetadata(_request: unknown, params: Record<string, string | string[]>): Metadata | null {
  const article = articleBySlug(String(params.slug));
  if (!article) return null;
  const url = `${profile.siteUrl}/articles/${article.slug}`;
  return {
    title: `${article.title} · ${profile.name}`,
    description: article.description,
    alternates: { canonical: url },
    authors: { name: profile.name, url: profile.siteUrl },
    openGraph: { title: article.title, description: article.description, url, type: 'article', publishedTime: article.date, authors: [profile.name] },
    twitter: { card: 'summary', title: article.title, description: article.description },
  };
}

export default function ArticleScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const article = articleBySlug(slug);
  if (!article) return <NotFound />;

  const others = articles.filter((other) => other.slug !== article.slug).slice(0, 3);
  const share = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${profile.siteUrl}/articles/${article.slug}`)}`;

  return (
    <Page back={{ label: 'All writing', href: '/?section=writing' }}>
      <Text style={styles.eyebrow}>{article.category} · {formatDate(article.date)} · {article.readTime}</Text>
      <Text role="heading" aria-level={1} style={styles.title}>{article.title}</Text>
      <Text style={styles.lead}>{article.description}</Text>

      <View style={styles.byline}>
        <View style={styles.avatar}><Text style={styles.avatarText}>IA</Text></View>
        <View>
          <Text style={styles.author}>{profile.name}</Text>
          <Text style={styles.authorRole}>{profile.role} · {profile.employer}</Text>
        </View>
      </View>

      <ArticleBody blocks={article.blocks} />

      <View style={styles.share}>
        <Button label="Share on LinkedIn" icon="logo-linkedin" variant="outline" href={share} small />
        <Button label="Email me about this" icon="mail-outline" variant="outline" href={`mailto:${profile.email}?subject=${encodeURIComponent(`Re: ${article.title}`)}`} small />
      </View>

      <Card style={{ marginTop: 40, gap: 14 }}>
        <Text style={styles.moreTitle}>More writing</Text>
        {others.map((other) => (
          <AppLink key={other.slug} href={`/articles/${other.slug}`}>
            {({ hovered }) => <Text style={[styles.moreLink, hovered && { color: colors.accent }]}>{other.title} →</Text>}
          </AppLink>
        ))}
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.accent, fontFamily: fonts.mono, fontSize: 12.5, letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 40, lineHeight: 46, letterSpacing: -1, marginTop: 16 },
  lead: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 19, lineHeight: 30, marginTop: 18 },
  byline: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 24, marginVertical: 28, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  avatar: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.onAccent, fontFamily: fonts.display, fontSize: 16 },
  author: { color: colors.text, fontFamily: fonts.bodySemiBold, fontSize: 15 },
  authorRole: { color: colors.textDim, fontFamily: fonts.body, fontSize: 13.5, marginTop: 2 },
  share: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 40, paddingTop: 28, borderTopWidth: 1, borderTopColor: colors.border },
  moreTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 15, letterSpacing: 2, textTransform: 'uppercase' },
  moreLink: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 15.5, lineHeight: 23 },
});
