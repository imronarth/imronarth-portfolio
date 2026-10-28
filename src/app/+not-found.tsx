import type { Metadata } from 'expo-router/server';
import { StyleSheet, Text, View } from 'react-native';
import { Page } from '@/components/Page';
import { Body, Button } from '@/components/ui';
import { colors, fonts } from '@/theme';

export function generateMetadata(): Metadata {
  return { title: 'Page not found', robots: { index: false } };
}

export default function NotFound() {
  return (
    <Page back={{ label: 'Home', href: '/' }}>
      <Text style={styles.code}>404</Text>
      <Text role="heading" aria-level={1} style={styles.title}>This page does not exist</Text>
      <Body style={{ marginTop: 12 }}>The link may be old or mistyped. Everything else is one click away.</Body>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 28 }}>
        <Button label="Go home" icon="home-outline" href="/" />
        <Button label="Read the writing" icon="book-outline" variant="outline" href="/?section=writing" />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  code: { color: colors.accent, fontFamily: fonts.display, fontSize: 96, letterSpacing: -3 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 32, textTransform: 'uppercase' },
});
