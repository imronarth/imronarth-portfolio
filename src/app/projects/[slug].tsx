import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { StyleSheet, Text, View } from 'react-native';
import { Page } from '@/components/Page';
import { ArticleCard } from '@/components/sections';
import { Body, Button, Card, TagList, type IconName } from '@/components/ui';
import { articleBySlug } from '@/content/articles';
import { profile } from '@/content/profile';
import { projectBySlug, projects } from '@/content/projects';
import { colors, fonts } from '@/theme';
import NotFound from '../+not-found';

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export function generateMetadata(_request: unknown, params: Record<string, string | string[]>): Metadata | null {
  const project = projectBySlug(String(params.slug));
  if (!project) return null;
  const url = `${profile.siteUrl}/projects/${project.slug}`;
  const avatarUrl = `${profile.siteUrl}/avatar.png`;
  return {
    title: `${project.title} · ${profile.name}`,
    description: project.summary,
    alternates: { canonical: url },
    authors: { name: profile.name, url: profile.siteUrl },
    openGraph: { title: project.title, description: project.summary, url, siteName: profile.name, type: 'article', images: avatarUrl },
    twitter: { card: 'summary', title: project.title, description: project.summary, images: avatarUrl },
  };
}

function List({ items, icon }: { items: string[]; icon: IconName }) {
  return (
    <View style={{ gap: 12 }}>
      {items.map((item) => (
        <View key={item} style={styles.row}>
          <Ionicons name={icon} size={17} color={colors.accent} style={{ marginTop: 4 }} />
          <Body style={{ flex: 1, fontSize: 16.5, lineHeight: 27 }}>{item}</Body>
        </View>
      ))}
    </View>
  );
}

export default function ProjectScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const project = projectBySlug(slug);
  if (!project) return <NotFound />;

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const article = project.article ? articleBySlug(project.article) : undefined;

  return (
    <Page back={{ label: 'All projects', href: '/?section=work' }}>
      <Text style={styles.eyebrow}>{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')} · {project.category} · {project.year}</Text>
      <Text role="heading" aria-level={1} style={styles.title}>{project.title}</Text>
      <Text style={styles.context}>{project.role} · {project.context}</Text>
      <Text style={styles.lead}>{project.summary}</Text>

      <View style={{ marginTop: 22 }}><TagList items={project.stack} tone="accent" /></View>

      {project.links?.length ? (
        <View style={styles.actions}>
          {project.links.map((link, i) => (
            <Button key={link.href} label={link.label} icon={link.icon as IconName} href={link.href} variant={i === 0 ? 'primary' : 'outline'} />
          ))}
          {project.slug === 'auction-platform-api' ? <Button label="Try it live" icon="play" variant="outline" href="/?section=api" /> : null}
        </View>
      ) : null}

      {project.confidential ? (
        <Card style={styles.note}>
          <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} />
          <Body style={{ flex: 1, fontSize: 14.5, lineHeight: 23 }}>
            Built for an employer, so the code and screenshots are confidential. This page describes the problem and my contribution; the figures come from my CV.
          </Body>
        </Card>
      ) : null}

      <Text style={styles.h2}>The problem</Text>
      <Body style={{ fontSize: 17, lineHeight: 29 }}>{project.problem}</Body>

      <Text style={styles.h2}>What I did</Text>
      <List items={project.approach} icon="chevron-forward" />

      <Text style={styles.h2}>Outcome</Text>
      <List items={project.outcome} icon="checkmark-circle-outline" />

      {article ? (
        <>
          <Text style={styles.h2}>Related writing</Text>
          <ArticleCard article={article} />
        </>
      ) : null}

      <Card style={{ marginTop: 56, gap: 8 }}>
        <Text style={styles.nextLabel}>Next project</Text>
        <Button label={`${next.title} →`} variant="ghost" href={`/projects/${next.slug}`} />
      </Card>
    </Page>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.accent, fontFamily: fonts.mono, fontSize: 12.5, letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 44, lineHeight: 48, letterSpacing: -1.2, marginTop: 16, textTransform: 'uppercase' },
  context: { color: colors.textDim, fontFamily: fonts.bodyMedium, fontSize: 15, marginTop: 12 },
  lead: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 19, lineHeight: 30, marginTop: 20 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 28 },
  note: { flexDirection: 'row', gap: 12, marginTop: 28, padding: 18, alignItems: 'flex-start' },
  h2: { color: colors.text, fontFamily: fonts.display, fontSize: 15, letterSpacing: 2, textTransform: 'uppercase', marginTop: 48, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 12 },
  nextLabel: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase', paddingHorizontal: 22 },
});
