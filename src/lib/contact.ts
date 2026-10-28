import { profile } from '@/content/profile';

// The site is static (GitHub Pages), so messages go through FormSubmit, a form-to-email service
// that needs no account: it emails every submission to the address in the URL. The first
// submission sends an activation link to that inbox, which must be clicked once.
// Point EXPO_PUBLIC_CONTACT_ENDPOINT at another service (or your own API) to replace it.
const ENDPOINT = process.env.EXPO_PUBLIC_CONTACT_ENDPOINT || `https://formsubmit.co/ajax/${profile.email}`;
const TIMEOUT_MS = 15_000;

export type ContactMessage = { name: string; email: string; message: string };

export async function sendContactMessage({ name, email, message }: ContactMessage): Promise<void> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        name,
        email,
        message,
        _subject: `Portfolio enquiry from ${name}`,
        // replying to the notification email answers the visitor directly
        _replyto: email,
        _template: 'table',
        _captcha: 'false',
      }),
    });
    const result = await response.json().catch(() => ({}));
    // FormSubmit answers 200 with success "false" when, for example, the form is not activated yet
    if (!response.ok || String(result.success) !== 'true') {
      throw new Error(result.message || `The mail service answered ${response.status}`);
    }
  } finally {
    clearTimeout(timer);
  }
}

export const mailtoLink = ({ name, email, message }: ContactMessage) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio enquiry from ${name}`)}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
