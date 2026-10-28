import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { navItems, profile, type SectionId } from '@/content/profile';
import { colors, fonts, layout } from '@/theme';
import { ThemeToggle } from './ThemeToggle';
import { AppLink, Button, useBreakpoint } from './ui';

export const NAV_HEIGHT = 68;

// On the home page the links scroll to sections; on other pages they link back to them.
export function NavBar({ onNavigate }: { onNavigate?: (id: SectionId) => void }) {
  const { isPhone } = useBreakpoint();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);

  const go = (id: SectionId) => {
    setOpen(false);
    onNavigate?.(id);
  };

  const item = (id: SectionId, label: string, large = false) => {
    const text = (hovered?: boolean) => (
      <Text style={[large ? styles.menuLink : styles.link, hovered && { color: colors.text }]}>{label}</Text>
    );
    return onNavigate ? (
      <Pressable key={id} onPress={() => go(id)} style={large ? styles.menuItem : styles.linkHit}>
        {(state) => text((state as { hovered?: boolean }).hovered)}
      </Pressable>
    ) : (
      <AppLink key={id} href={`/?section=${id}`} style={large ? styles.menuItem : styles.linkHit}>
        {(state) => text(state.hovered)}
      </AppLink>
    );
  };

  const brand = (
    <View style={styles.brandRow}>
      <View style={styles.logo}><Text style={styles.logoText}>IA</Text></View>
      <Text style={styles.brand}>{profile.shortName}<Text style={{ color: colors.accent }}>.</Text></Text>
    </View>
  );

  return (
    <View style={[styles.bar, { paddingTop: insets.top }]}>
      <View style={[styles.inner, { paddingHorizontal: isPhone ? 20 : 32 }]}>
        {onNavigate ? <Pressable onPress={() => go('top')} accessibilityLabel="Back to top">{brand}</Pressable> : <AppLink href="/">{brand}</AppLink>}

        {isPhone ? (
          <View style={styles.links}>
            <ThemeToggle />
            <Pressable onPress={() => setOpen(!open)} style={styles.menuButton} accessibilityLabel={open ? 'Close menu' : 'Open menu'}>
              <Ionicons name={open ? 'close' : 'menu'} size={22} color={colors.text} />
            </Pressable>
          </View>
        ) : (
          <View style={styles.links}>
            {navItems.map(({ id, label }) => item(id, label))}
            <View style={{ marginHorizontal: 6 }}><ThemeToggle /></View>
            <Button label="Résumé" icon="download-outline" variant="outline" href={profile.cv} download small />
          </View>
        )}
      </View>

      {isPhone && open ? (
        <View style={styles.menu}>
          {navItems.map(({ id, label }) => item(id, label, true))}
          <View style={{ marginTop: 12 }}>
            <Button label="Download résumé" icon="download-outline" href={profile.cv} download />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
    backgroundColor: colors.navBg, borderBottomWidth: 1, borderBottomColor: colors.border,
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(14px)' } as object) : {}),
  },
  inner: { height: NAV_HEIGHT, width: '100%', maxWidth: layout.maxWidth, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 34, height: 34, borderRadius: 10, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  logoText: { color: colors.onAccent, fontFamily: fonts.display, fontSize: 15, letterSpacing: -0.5 },
  brand: { color: colors.text, fontFamily: fonts.display, fontSize: 19, letterSpacing: -0.4 },
  links: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  linkHit: { paddingHorizontal: 12, paddingVertical: 8 },
  link: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 14.5 },
  menuButton: { width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  menu: { paddingHorizontal: 20, paddingBottom: 24, borderTopWidth: 1, borderTopColor: colors.border },
  menuItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border },
  menuLink: { color: colors.text, fontFamily: fonts.display, fontSize: 24, textTransform: 'uppercase', letterSpacing: -0.4 },
});
