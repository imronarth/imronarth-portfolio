import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { articles, formatDate, type Article } from '@/content/articles';
import { profile } from '@/content/profile';
import { projectCategories, projects, type Project, type ProjectCategory } from '@/content/projects';
import { publications } from '@/content/publications';
import { certifications, education, experience, leadership, skills } from '@/content/resume';
import { colors, fonts, radius } from '@/theme';
import { Reveal } from './motion';
import { AppLink, Body, Button, Card, Container, IconBox, SectionHeader, Tag, TagList, useBreakpoint, type IconName } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');

// columns for a responsive grid: width of each cell as a percentage string
const useColumns = (desktop: number, tablet = 2) => {
  const { isPhone, isDesktop } = useBreakpoint();
  return isPhone ? 1 : isDesktop ? desktop : tablet;
};

function Grid({ columns, children, gap = 16 }: { columns: number; children: React.ReactNode[]; gap?: number }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -gap / 2, rowGap: gap }}>
      {children.map((child, i) => (
        <View key={i} style={{ width: `${100 / columns}%`, paddingHorizontal: gap / 2 }}>{child}</View>
      ))}
    </View>
  );
}

// ---- About

export function About() {
  const columns = useColumns(3);
  const serviceColumns = useColumns(2, 2);

  return (
    <Container>
      <SectionHeader index="01" eyebrow="About" title="Engineering for operations" />
      <View style={{ gap: 18, maxWidth: 780 }}>
        {profile.about.map((paragraph, i) => (
          <Reveal key={paragraph} delay={i}><Body style={{ fontSize: 17, lineHeight: 28 }}>{paragraph}</Body></Reveal>
        ))}
      </View>

      <Text style={[styles.subheading, { marginTop: 56 }]}>Impact at a glance</Text>
      <Grid columns={columns}>
        {profile.stats.map((stat, i) => (
          <Reveal key={stat.label} delay={i % columns} style={styles.stat}>
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </Reveal>
        ))}
      </Grid>

      <Text style={[styles.subheading, { marginTop: 56 }]}>What I do</Text>
      <Grid columns={serviceColumns}>
        {profile.services.map((service, i) => (
          <Reveal key={service.title} delay={i % serviceColumns} style={{ height: '100%' }}>
            <Card style={styles.service}>
              <IconBox name={service.icon as IconName} />
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.cardTitle}>{service.title}</Text>
                <Body style={{ fontSize: 15, lineHeight: 24 }}>{service.text}</Body>
              </View>
            </Card>
          </Reveal>
        ))}
      </Grid>
    </Container>
  );
}

// ---- Work

function ProjectCard({ project, index, total }: { project: Project; index: number; total: number }) {
  const featured = index === 0;
  return (
    <AppLink
      href={`/projects/${project.slug}`}
      accessibilityLabel={`${project.title} case study`}
      style={({ hovered }) => [styles.projectCard, featured && styles.projectFeatured, hovered && { borderColor: colors.accentBorder, backgroundColor: colors.cardHover, transform: [{ translateY: -4 }] }]}
    >
      {({ hovered }) => (
        <>
          <View style={styles.projectTop}>
            <Text style={styles.projectIndex}>{pad(index + 1)} / {pad(total)}</Text>
            <Ionicons name={project.icon as IconName} size={22} color={featured || hovered ? colors.accent : colors.textDim} />
          </View>
          <Text style={styles.projectMeta}>{project.category} · {project.year}</Text>
          <Text style={styles.projectTitle}>{project.title}</Text>
          <Text style={styles.projectContext}>{project.role} · {project.context}</Text>
          <Body style={{ fontSize: 15, lineHeight: 24, marginTop: 12 }}>{project.summary}</Body>
          <View style={{ marginTop: 18 }}>
            <TagList items={project.stack.slice(0, 5)} tone={featured ? 'accent' : 'default'} />
          </View>
          <View style={styles.projectFooter}>
            <Text style={[styles.textLink, hovered && { color: colors.text }]}>Case study →</Text>
            {project.highlight ? <Text style={styles.projectHighlight}>{project.highlight}</Text> : null}
          </View>
        </>
      )}
    </AppLink>
  );
}

export function Work() {
  const [filter, setFilter] = useState<ProjectCategory | 'All'>('All');
  const columns = useColumns(2);
  const shown = projects.filter((project) => filter === 'All' || project.category === filter);

  return (
    <Container>
      <SectionHeader
        index="02"
        eyebrow="Selected work"
        title="Projects & case studies"
        intro="Production work from my roles (described, as the code belongs to my employers), plus open-source and research projects you can read and run."
      />
      <View style={styles.filters}>
        {(['All', ...projectCategories] as const).map((category) => (
          <Pressable key={category} onPress={() => setFilter(category)} style={[styles.filter, filter === category && styles.filterActive]}>
            <Text style={[styles.filterText, filter === category && { color: colors.onAccent }]}>{category}</Text>
          </Pressable>
        ))}
      </View>
      <Grid columns={columns} gap={18}>
        {shown.map((project, i) => (
          <Reveal key={project.slug} delay={i % columns} style={{ height: '100%' }}>
            <ProjectCard project={project} index={projects.indexOf(project)} total={projects.length} />
          </Reveal>
        ))}
      </Grid>
    </Container>
  );
}

// ---- Experience

export function Experience() {
  const { isPhone } = useBreakpoint();
  return (
    <Container>
      <SectionHeader index="03" eyebrow="Experience" title="Where I’ve been" />
      <View>
        {experience.map((job, i) => (
          <Reveal key={`${job.role}-${job.start}`} style={[styles.job, isPhone && { flexDirection: 'column', gap: 10 }]}>
            <View style={[styles.jobAside, isPhone && { width: 'auto' }]}>
              <Text style={styles.jobDates}>{job.start} — {job.end}</Text>
              <Text style={styles.jobLocation}>{job.location}</Text>
              {job.current ? <View style={{ alignSelf: 'flex-start', marginTop: 8 }}><Tag tone="accent">Current</Tag></View> : null}
            </View>
            <View style={styles.jobRail}>
              <View style={[styles.jobDot, job.current && { backgroundColor: colors.accent, borderColor: colors.accent }]} />
              {i < experience.length - 1 ? <View style={styles.jobLine} /> : null}
            </View>
            <View style={styles.jobBody}>
              <Text style={styles.jobRole}>{job.role}</Text>
              <Text style={styles.jobCompany}>{job.company}{job.group ? ` · ${job.group}` : ''}</Text>
              <View style={{ gap: 9, marginTop: 14 }}>
                {job.bullets.map((bullet) => (
                  <View key={bullet} style={styles.bulletRow}>
                    <Text style={styles.bulletMark}>▸</Text>
                    <Body style={{ flex: 1, fontSize: 15.5, lineHeight: 25 }}>{bullet}</Body>
                  </View>
                ))}
              </View>
              <View style={{ marginTop: 16 }}><TagList items={job.stack} /></View>
            </View>
          </Reveal>
        ))}
      </View>
    </Container>
  );
}

// ---- Education, leadership, skills, certifications

export function Foundations() {
  const columns = useColumns(2);
  const skillColumns = useColumns(3);
  return (
    <Container>
      <SectionHeader index="04" eyebrow="Foundations" title="Education & skills" />
      <Grid columns={columns}>
        {education.map((school, i) => (
          <Reveal key={school.school} delay={i} style={{ height: '100%' }}>
            <Card style={{ gap: 6, height: '100%' }}>
              <IconBox name="school-outline" />
              <Text style={[styles.cardTitle, { marginTop: 12 }]}>{school.degree}</Text>
              <Text style={styles.jobCompany}>{school.school} · {school.location}</Text>
              <Text style={styles.small}>{school.dates} · GPA {school.gpa}</Text>
              <Body style={{ fontSize: 15, lineHeight: 24, marginTop: 8 }}>{school.notes}</Body>
            </Card>
          </Reveal>
        ))}
      </Grid>

      <Card style={{ marginTop: 16, gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconBox name="people-outline" />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{leadership.role}</Text>
            <Text style={styles.jobCompany}>{leadership.org} · {leadership.dates}</Text>
          </View>
        </View>
        <View style={{ gap: 6, marginTop: 10 }}>
          {leadership.bullets.map((bullet) => (
            <View key={bullet} style={styles.bulletRow}>
              <Text style={styles.bulletMark}>▸</Text>
              <Body style={{ flex: 1, fontSize: 15 }}>{bullet}</Body>
            </View>
          ))}
        </View>
      </Card>

      <Text style={[styles.subheading, { marginTop: 48 }]}>Technical skills</Text>
      <Grid columns={skillColumns}>
        {skills.map((group, i) => (
          <Reveal key={group.title} delay={i % skillColumns} style={{ height: '100%' }}>
            <Card style={{ gap: 14, height: '100%' }}>
              <Text style={styles.skillTitle}>{group.title}</Text>
              <TagList items={group.items} />
            </Card>
          </Reveal>
        ))}
      </Grid>

      <Text style={[styles.subheading, { marginTop: 48 }]}>Certifications & training</Text>
      <Card style={{ paddingVertical: 8 }}>
        {certifications.map((cert, i) => (
          <View key={cert.name} style={[styles.certRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Ionicons name="ribbon-outline" size={18} color={colors.accent} />
            <Text style={styles.certName}>{cert.name}</Text>
            <Text style={styles.small}>{cert.issuer} · {cert.year}</Text>
          </View>
        ))}
      </Card>
    </Container>
  );
}

// ---- Publications

function CopyCitation({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      label={copied ? 'Copied' : 'Copy citation'}
      icon={copied ? 'checkmark' : 'copy-outline'}
      variant="outline"
      small
      onPress={async () => {
        await Clipboard.setStringAsync(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
    />
  );
}

export function Publications() {
  return (
    <Container>
      <SectionHeader index="05" eyebrow="Publications" title="Research & theses" />
      <View style={{ gap: 18 }}>
        {publications.map((publication) => (
          <Reveal key={publication.title}>
          <Card style={{ gap: 10 }}>
            <Text style={styles.projectMeta}>{publication.type} · {publication.year}</Text>
            <Text style={[styles.cardTitle, { fontSize: 22, lineHeight: 29 }]}>{publication.title}</Text>
            <Text style={styles.original}>{publication.original}</Text>
            <Text style={styles.small}>
              <Text style={{ color: colors.text, fontFamily: fonts.bodySemiBold }}>{publication.authors}</Text> · {publication.venue}
            </Text>
            {publication.supervisors ? <Text style={styles.small}>Supervisors: {publication.supervisors}</Text> : null}
            <Body style={{ fontSize: 15.5, marginTop: 4 }}>{publication.summary}</Body>
            <View style={{ marginTop: 4 }}><TagList items={publication.tags} /></View>
            <View style={styles.actions}>
              <Button label={publication.linkLabel} icon="library-outline" href={publication.href} small />
              <CopyCitation text={publication.citation} />
            </View>
            <Text style={styles.citation} selectable>{publication.citation}</Text>
          </Card>
          </Reveal>
        ))}
      </View>
    </Container>
  );
}

// ---- Writing

export function ArticleCard({ article }: { article: Article }) {
  return (
    <AppLink
      href={`/articles/${article.slug}`}
      style={({ hovered }) => [styles.articleCard, hovered && { borderColor: colors.accentBorder, backgroundColor: colors.cardHover, transform: [{ translateY: -4 }] }]}
    >
      {({ hovered }) => (
        <>
          <View style={styles.articleCover}>
            <Ionicons name={article.icon as IconName} size={30} color={hovered ? colors.accent : colors.textMuted} />
            <Text style={styles.articleCategory}>{article.category}</Text>
          </View>
          <View style={{ padding: 22, gap: 10, flex: 1 }}>
            <Text style={styles.small}>{formatDate(article.date)} · {article.readTime}</Text>
            <Text style={[styles.cardTitle, { fontSize: 19, lineHeight: 26 }]}>{article.title}</Text>
            <Body style={{ fontSize: 14.5, lineHeight: 23 }}>{article.description}</Body>
            <Text style={[styles.textLink, { marginTop: 'auto', paddingTop: 6 }, hovered && { color: colors.text }]}>Read article →</Text>
          </View>
        </>
      )}
    </AppLink>
  );
}

export function Writing() {
  const columns = useColumns(3);
  return (
    <Container>
      <SectionHeader
        index="06"
        eyebrow="Writing"
        title="Notes on backend & full stack"
        intro="Field notes from building auction, IoT and enterprise systems: authentication, performance, event-driven design and the tooling around them."
      />
      <Grid columns={columns} gap={18}>
        {articles.map((article, i) => (
          <Reveal key={article.slug} delay={i % columns} style={{ height: '100%' }}><ArticleCard article={article} /></Reveal>
        ))}
      </Grid>
    </Container>
  );
}

// ---- Footer

export function Footer({ onTop }: { onTop?: () => void }) {
  return (
    <View style={styles.footer}>
      <Container style={styles.footerInner}>
        <Text style={styles.small}>© {new Date().getFullYear()} {profile.name} · Built with React Native & Expo</Text>
        {onTop ? (
          <Pressable onPress={onTop}><Text style={styles.textLink}>Back to top ↑</Text></Pressable>
        ) : (
          <AppLink href="/"><Text style={styles.textLink}>Home →</Text></AppLink>
        )}
      </Container>
    </View>
  );
}

export const styles = StyleSheet.create({
  subheading: { color: colors.text, fontFamily: fonts.display, fontSize: 15, letterSpacing: 2, textTransform: 'uppercase', marginBottom: 18 },
  stat: { paddingVertical: 22, borderTopWidth: 1, borderTopColor: colors.borderStrong, gap: 6 },
  statValue: { color: colors.accent, fontFamily: fonts.display, fontSize: 44, letterSpacing: -1.2 },
  statLabel: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 14.5, lineHeight: 22, maxWidth: 280 },
  service: { flexDirection: 'row', gap: 16, height: '100%' },
  cardTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },
  filter: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border },
  filterActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  filterText: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 14 },
  projectCard: { height: '100%', padding: 26, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  projectFeatured: { borderColor: colors.accentBorder },
  projectTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
  projectIndex: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 13 },
  projectMeta: { color: colors.accent, fontFamily: fonts.bodyMedium, fontSize: 12.5, letterSpacing: 1.6, textTransform: 'uppercase' },
  projectTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 26, lineHeight: 31, letterSpacing: -0.6, marginTop: 8 },
  projectContext: { color: colors.textDim, fontFamily: fonts.body, fontSize: 13.5, marginTop: 6 },
  projectFooter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 'auto', paddingTop: 22 },
  projectHighlight: { color: colors.live, fontFamily: fonts.bodyMedium, fontSize: 12.5 },
  textLink: { color: colors.accent, fontFamily: fonts.bodySemiBold, fontSize: 14.5 },
  job: { flexDirection: 'row', gap: 24 },
  jobAside: { width: 170, paddingTop: 2 },
  jobDates: { color: colors.text, fontFamily: fonts.mono, fontSize: 13 },
  jobLocation: { color: colors.textDim, fontFamily: fonts.body, fontSize: 13.5, marginTop: 4 },
  jobRail: { width: 14, alignItems: 'center', position: 'relative' },
  jobDot: { width: 13, height: 13, borderRadius: 7, borderWidth: 2, borderColor: colors.borderStrong, backgroundColor: colors.bg, marginTop: 5 },
  jobLine: { flex: 1, width: 1, backgroundColor: colors.border, marginTop: 6 },
  jobBody: { flex: 1, paddingBottom: 48 },
  jobRole: { color: colors.text, fontFamily: fonts.display, fontSize: 23, letterSpacing: -0.4 },
  jobCompany: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 15, marginTop: 4 },
  bulletRow: { flexDirection: 'row', gap: 10 },
  bulletMark: { color: colors.accent, fontSize: 13, lineHeight: 25 },
  small: { color: colors.textDim, fontFamily: fonts.body, fontSize: 13.5, lineHeight: 20 },
  skillTitle: { color: colors.accent, fontFamily: fonts.bodySemiBold, fontSize: 13, letterSpacing: 1.6, textTransform: 'uppercase' },
  certRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12, rowGap: 4, paddingVertical: 14 },
  certName: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 15, flexGrow: 1 },
  original: { color: colors.textMuted, fontFamily: fonts.body, fontStyle: 'italic', fontSize: 15, lineHeight: 23 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 8 },
  citation: { color: colors.textDim, fontFamily: fonts.mono, fontSize: 12, lineHeight: 19, padding: 14, borderRadius: radius.sm, backgroundColor: colors.bgElevated, marginTop: 6 },
  articleCard: { height: '100%', borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, overflow: 'hidden' },
  articleCover: { height: 120, padding: 22, justifyContent: 'space-between', backgroundColor: colors.bgElevated, borderBottomWidth: 1, borderBottomColor: colors.border },
  articleCategory: { color: colors.accent, fontFamily: fonts.mono, fontSize: 12, letterSpacing: 1.6, textTransform: 'uppercase' },
  footer: { borderTopWidth: 1, borderTopColor: colors.border, paddingVertical: 28 },
  footerInner: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
});
