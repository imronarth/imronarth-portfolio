import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { profile } from '@/content/profile';
import { colors, fonts, radius } from '@/theme';
import { AppLink, Body, Button, Card, Container, IconBox, useBreakpoint, type IconName } from './ui';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// A static site has no server to send mail, so the form prepares the email in the visitor's own
// mail app. Nothing is stored anywhere, and the visitor sees exactly what will be sent.
function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState<string | null>(null);
  const [opened, setOpened] = useState(false);

  const update = (field: keyof typeof form) => (value: string) => {
    setForm({ ...form, [field]: value });
    setError(null);
  };

  const submit = async () => {
    if (form.name.trim().length < 2) return setError('Please add your name.');
    if (!EMAIL.test(form.email.trim())) return setError('Please add a valid email address so I can reply.');
    if (form.message.trim().length < 10) return setError('Please write a message of at least 10 characters.');

    const subject = `Portfolio enquiry from ${form.name.trim()}`;
    const body = `${form.message.trim()}\n\n${form.name.trim()}\n${form.email.trim()}`;
    await Linking.openURL(`mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
    setOpened(true);
  };

  const field = (key: keyof typeof form, placeholder: string, options: Partial<React.ComponentProps<typeof TextInput>> = {}) => (
    <TextInput
      value={form[key]}
      onChangeText={update(key)}
      placeholder={placeholder}
      placeholderTextColor={colors.textDim}
      accessibilityLabel={placeholder}
      style={[styles.input, options.multiline && { minHeight: 140, textAlignVertical: 'top' }]}
      {...options}
    />
  );

  return (
    <Card style={{ gap: 12 }}>
      <Text style={styles.formTitle}>Send a message</Text>
      {field('name', 'Your name', { autoComplete: 'name', maxLength: 100 })}
      {field('email', 'Your email', { autoComplete: 'email', keyboardType: 'email-address', autoCapitalize: 'none', maxLength: 254 })}
      {field('message', 'What would you like to build?', { multiline: true, maxLength: 4000 })}
      {error ? <Text style={[styles.note, { color: colors.danger }]}>{error}</Text> : null}
      {opened ? <Text style={[styles.note, { color: colors.live }]}>Your email app should now be open with the message ready. If not, write to {profile.email}.</Text> : null}
      <Button label="Send message" icon="paper-plane-outline" onPress={submit} />
      <Text style={styles.note}>Opens your email app with the message ready to send. Nothing is stored on this site.</Text>
    </Card>
  );
}

export function Contact() {
  const { isDesktop, isPhone } = useBreakpoint();
  const details: { icon: IconName; label: string; value: string; href?: string }[] = [
    { icon: 'mail-outline', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
    { icon: 'logo-linkedin', label: 'LinkedIn', value: 'in/imronaf', href: profile.linkedin },
    { icon: 'logo-github', label: 'GitHub', value: 'imronarth', href: profile.github },
    { icon: 'location-outline', label: 'Location', value: profile.location },
    { icon: 'briefcase-outline', label: 'Availability', value: profile.availability },
  ];

  return (
    <Container>
      <View style={[styles.row, !isDesktop && { flexDirection: 'column' }]}>
        <View style={{ flex: 1, gap: 18 }}>
          <Text style={styles.eyebrow}><Text style={{ color: colors.accent, fontFamily: fonts.mono }}>08 </Text>Contact</Text>
          <Text role="heading" aria-level={2} style={[styles.title, isPhone && { fontSize: 40, lineHeight: 42 }]}>
            Let’s build something <Text style={{ color: colors.accent }}>reliable.</Text>
          </Text>
          <Body style={{ fontSize: 17, lineHeight: 28, maxWidth: 480 }}>
            Hiring for a backend or full-stack role, or need a hand with an API, an integration or a cloud IoT pipeline? I would like to hear about it.
          </Body>

          <View style={{ gap: 4, marginTop: 8 }}>
            {details.map((detail) => {
              const content = (
                <View style={styles.detail}>
                  <IconBox name={detail.icon} size={18} style={{ width: 40, height: 40 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailLabel}>{detail.label}</Text>
                    <Text style={styles.detailValue}>{detail.value}</Text>
                  </View>
                  {detail.href ? <Ionicons name="arrow-forward" size={16} color={colors.textDim} /> : null}
                </View>
              );
              return detail.href ? <AppLink key={detail.label} href={detail.href}>{content}</AppLink> : <View key={detail.label}>{content}</View>;
            })}
          </View>

          <View style={{ flexDirection: 'row', marginTop: 8 }}>
            <Button label="Download résumé (PDF)" icon="download-outline" variant="outline" href={profile.cv} download />
          </View>
        </View>

        <View style={{ flex: 1 }}>
          <ContactForm />
        </View>
      </View>
    </Container>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 48 },
  eyebrow: { color: colors.textMuted, fontFamily: fonts.bodyMedium, fontSize: 13, letterSpacing: 2.4, textTransform: 'uppercase' },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 56, lineHeight: 58, letterSpacing: -1.4, textTransform: 'uppercase' },
  detail: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 10 },
  detailLabel: { color: colors.textDim, fontFamily: fonts.body, fontSize: 12.5, textTransform: 'uppercase', letterSpacing: 1.2 },
  detailValue: { color: colors.text, fontFamily: fonts.bodyMedium, fontSize: 15.5, marginTop: 2 },
  formTitle: { color: colors.text, fontFamily: fonts.display, fontSize: 20, marginBottom: 4 },
  input: {
    color: colors.text, fontFamily: fonts.body, fontSize: 15.5, paddingHorizontal: 16, paddingVertical: 14,
    borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.bgElevated,
  },
  note: { color: colors.textDim, fontFamily: fonts.body, fontSize: 13, lineHeight: 20 },
});
