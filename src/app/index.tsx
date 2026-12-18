import { useLocalSearchParams } from 'expo-router';
import type { Metadata } from 'expo-router/server';
import { useCallback, useRef, type ReactNode } from 'react';
import { Animated, View, type LayoutChangeEvent, type ScrollViewInstance } from 'react-native';
import { ApiPlayground } from '@/components/ApiPlayground';
import { Contact } from '@/components/Contact';
import { Hero } from '@/components/Hero';
import { Preloader } from '@/components/motion';
import { ScrollExpand } from '@/components/ScrollExpand';
import { NAV_HEIGHT, NavBar } from '@/components/NavBar';
import { About, Experience, Footer, Foundations, Publications, Work, Writing } from '@/components/sections';
import { useBreakpoint } from '@/components/ui';
import { profile, type SectionId } from '@/content/profile';
import { colors } from '@/theme';

export function generateMetadata(): Metadata {
  const title = `${profile.name} · ${profile.role}`;
  const description =
    `${profile.name} is a Backend Engineer in Jakarta building APIs, integrations and Azure cloud IoT services ` +
    'with Laravel and Express.js.';
  const url = `${profile.siteUrl}/`;
  const avatarUrl = `${profile.siteUrl}/avatar.png`;
  return {
    title,
    description,
    keywords: [
      profile.name,
      'Imron Athoriq',
      'imronarth',
      'Backend Engineer Indonesia',
      'Backend Developer Jakarta',
      'Laravel',
      'Express.js',
      'Azure IoT Hub',
    ],
    authors: { name: profile.name, url },
    creator: profile.name,
    publisher: profile.name,
    robots: { index: true, follow: true },
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: 'profile',
      siteName: profile.name,
      locale: 'en_US',
      countryName: 'Indonesia',
      images: [{ url: avatarUrl, alt: profile.name }],
    },
    twitter: { card: 'summary', title, description, images: [avatarUrl] },
  };
}

export default function Home() {
  const scroll = useRef<ScrollViewInstance>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const offsets = useRef<Partial<Record<SectionId, number>>>({});
  const pending = useRef<SectionId | null>(null);
  const { isPhone } = useBreakpoint();
  // arriving from another page: /?section=writing
  const { section } = useLocalSearchParams<{ section?: SectionId }>();
  if (section && pending.current === null && offsets.current[section] === undefined) pending.current = section;

  const scrollTo = useCallback((id: SectionId, animated = true) => {
    const y = id === 'top' ? 0 : (offsets.current[id] ?? 0) - NAV_HEIGHT - 8;
    scroll.current?.scrollTo({ y: Math.max(0, y), animated });
  }, []);

  const register = (id: SectionId) => (event: LayoutChangeEvent) => {
    offsets.current[id] = event.nativeEvent.layout.y;
    if (pending.current === id) {
      pending.current = null;
      requestAnimationFrame(() => scrollTo(id, false));
    }
  };

  const gap = isPhone ? 96 : 140;
  const block = (id: SectionId, children: ReactNode) => (
    <View nativeID={id} onLayout={register(id)} style={{ paddingTop: gap }}>{children}</View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <Animated.ScrollView
        ref={scroll as never}
        contentContainerStyle={{ paddingTop: NAV_HEIGHT }}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
      >
        <Hero onExplore={() => scrollTo('work')} onContact={() => scrollTo('contact')} />
        <ScrollExpand scrollY={scrollY} />
        {block('about', <About />)}
        {block('work', <Work />)}
        {block('experience', <Experience />)}
        {block('foundations', <Foundations />)}
        {block('publications', <Publications />)}
        {block('writing', <Writing />)}
        {block('api', <ApiPlayground />)}
        {block('contact', <Contact />)}
        <View style={{ height: gap }} />
        <Footer onTop={() => scrollTo('top')} />
      </Animated.ScrollView>
      <NavBar onNavigate={scrollTo} />
      <Preloader name={profile.name} />
    </View>
  );
}
