import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '@/theme';
import { NAV_HEIGHT, NavBar } from './NavBar';
import { Footer } from './sections';
import { AppLink, Container } from './ui';

// shell for article and case-study pages: navigation, a back link and the footer
export function Page({ back, children }: { back: { label: string; href: string }; children: ReactNode }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: NAV_HEIGHT }}>
        <Container narrow style={{ paddingTop: 48, paddingBottom: 96 }}>
          <AppLink href={back.href} style={{ alignSelf: 'flex-start', marginBottom: 32 }}>
            {({ hovered }) => <Text style={[styles.back, hovered && { color: colors.text }]}>← {back.label}</Text>}
          </AppLink>
          {children}
        </Container>
        <Footer />
      </ScrollView>
      <NavBar />
    </View>
  );
}

const styles = StyleSheet.create({
  back: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 14.5 },
});
