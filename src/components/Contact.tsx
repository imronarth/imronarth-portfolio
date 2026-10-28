import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import { profile } from '@/content/profile';
import { ContactError, mailtoLink, sendContactMessage } from '@/lib/contact';
import { colors, fonts, radius } from '@/theme';
import { AppLink, Body, Button, Card, Container, IconBox, useBreakpoint, type IconName } from './ui';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = 'idle' | 'sending' | 'sent' | 'failed';

// Sends the message straight to Imron's inbox (see lib/contact.ts); the visitor's mail app is
// only offered as a fallback if the mail service cannot be reached.
function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  // a field people cannot see; bots that fill in every input give themselves away
  const [trap, setTrap] = useState('');
  const [slow, setSlow] = useState(false);

  const update = (field: keyof typeof form) => (value: string) => {
    setForm({ ...form, [field]: value });
    setError(null);
    if (status !== 'sending') setStatus('idle');
  };

  const message = () => ({ name: form.name.trim(), email: form.email.trim(), message: form.message.trim() });

  const submit = async () => {
    if (status === 'sending') return;
    if (form.name.trim().length < 2) return setError('Please add your name.');
    if (!EMAIL.test(form.email.trim())) return setError('Please add a valid email address so I can reply.');
    if (form.message.trim().length < 10) return setError('Please write a message of at least 10 characters.');
    if (trap) return setStatus('sent');

    setStatus('sending');
    setSlow(false);
    const slowTimer = setTimeout(() => setSlow(true), 6000);
    try {
      await sendContactMessage(message());
      setStatus('sent');
      setForm({ name: '', email: '', message: '' });
    } catch (failure) {
      // the reason (not activated, timeout, …) is for whoever maintains the site, not the visitor
      console.warn('Contact form:', failure instanceof ContactError ? `${failure.kind}: ${failure.message}` : failure);
      setStatus('failed');
    } finally {
      clearTimeout(slowTimer);
    }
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
      <TextInput value={trap} onChangeText={setTrap} style={styles.trap} tabIndex={-1} aria-hidden autoComplete="off" importantForAutofill="no" />
      {error ? <Text style={[styles.note, { color: colors.danger }]}>{error}</Text> : null}
      {status === 'sending' && slow ? (
        <Text style={styles.note}>Still sending… the mail service can take up to a minute. Please keep this page open.</Text>
      ) : null}
      {status === 'sent' ? (
        <View style={styles.banner}>
          <Ionicons name="checkmark-circle" size={18} color={colors.live} />
          <Text style={[styles.note, { color: colors.live, flex: 1 }]}>Thanks, your message has been sent. I will reply by email.</Text>
        </View>
      ) : null}
      {status === 'failed' ? (
        <View style={{ gap: 10 }}>
          <Text style={[styles.note, { color: colors.danger }]}>
            Sorry, the message could not be sent right now. You can send it from your email app instead, or write to {profile.email}.
          </Text>
          <Button label="Open in my email app" icon="mail-outline" variant="outline" small onPress={() => Linking.openURL(mailtoLink(message()))} />
        </View>
      ) : null}
      <Button
        label={status === 'sending' ? 'Sending…' : 'Send message'}
        icon={status === 'sending' ? 'hourglass-outline' : 'paper-plane-outline'}
        onPress={submit}
        disabled={status === 'sending'}
      />
      <Text style={styles.note}>Your message goes straight to my inbox, and I will reply by email.</Text>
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
  banner: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: radius.md, backgroundColor: colors.bgElevated, borderWidth: 1, borderColor: colors.border },
  trap: { position: 'absolute', width: 1, height: 1, opacity: 0, left: -9999 },
});
