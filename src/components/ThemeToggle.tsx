import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';
import { colors, type ThemeName } from '@/theme';

const systemQuery = () => window.matchMedia('(prefers-color-scheme: light)');

// the explicit choice on <html>, otherwise the system setting
const currentTheme = (): ThemeName => {
  const chosen = document.documentElement.getAttribute('data-theme');
  if (chosen === 'light' || chosen === 'dark') return chosen;
  return systemQuery().matches ? 'light' : 'dark';
};

// Web only: the colours are CSS variables (see theme.ts), so switching is one attribute.
// The native apps follow the phone's system setting instead.
export function ThemeToggle() {
  // unknown during static rendering; read from the page once it is running
  const [theme, setTheme] = useState<ThemeName | null>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    setTheme(currentTheme());
    // keep the icon right when the system theme changes and nothing was chosen
    const query = systemQuery();
    const onChange = () => setTheme(currentTheme());
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  if (Platform.OS !== 'web') return null;

  const next: ThemeName = theme === 'light' ? 'dark' : 'light';
  const toggle = () => {
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      // private mode or blocked storage: the switch still works for this visit
    }
    setTheme(next);
  };

  return (
    <Pressable
      role="button"
      onPress={toggle}
      accessibilityLabel={`Switch to ${next} mode`}
      style={(state) => [styles.button, (state as { hovered?: boolean }).hovered && { borderColor: colors.textDim, backgroundColor: colors.card }]}
    >
      <Ionicons name={theme === null ? 'contrast-outline' : theme === 'light' ? 'moon-outline' : 'sunny-outline'} size={18} color={colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 42, height: 42, borderRadius: 12, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
});
