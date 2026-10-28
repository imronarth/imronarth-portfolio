import { profile } from '@/content/profile';

// The site is static (GitHub Pages), so messages go through a form-to-email service:
//  - Web3Forms, when EXPO_PUBLIC_WEB3FORMS_KEY is set (fast; the key is created for the
//    receiving address at web3forms.com and arrives in that inbox), otherwise
//  - FormSubmit, which needs no key but must be activated once from the receiving inbox,
//    and can take up to a minute to answer.
const WEB3FORMS_KEY = process.env.EXPO_PUBLIC_WEB3FORMS_KEY;
const FORMSUBMIT_URL = `https://formsubmit.co/ajax/${profile.email}`;
// FormSubmit has been seen taking ~60 s; Web3Forms answers in about a second
const TIMEOUT_MS = WEB3FORMS_KEY ? 20_000 : 75_000;

export type ContactMessage = { name: string; email: string; message: string };

export class ContactError extends Error {
  constructor(public kind: 'not-activated' | 'timeout' | 'failed', message: string) {
    super(message);
  }
}

const subjectOf = (name: string) => `Portfolio enquiry from ${name}`;

function request({ name, email, message }: ContactMessage) {
  if (WEB3FORMS_KEY) {
    return {
      url: 'https://api.web3forms.com/submit',
      body: { access_key: WEB3FORMS_KEY, subject: subjectOf(name), from_name: 'Portfolio contact form', replyto: email, name, email, message },
    };
  }
  return {
    url: FORMSUBMIT_URL,
    // _replyto: replying to the notification email answers the visitor directly
    body: { name, email, message, _subject: subjectOf(name), _replyto: email, _template: 'table', _captcha: 'false' },
  };
}

export async function sendContactMessage(contact: ContactMessage): Promise<void> {
  const { url, body } = request(contact);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new ContactError(controller.signal.aborted ? 'timeout' : 'failed', String(error));
  } finally {
    clearTimeout(timer);
  }

  const result = await response.json().catch(() => ({}));
  // both services answer 200 with success false for problems such as a form not yet activated
  if (!response.ok || String(result.success) !== 'true') {
    const text = String(result.message ?? `The mail service answered ${response.status}`);
    throw new ContactError(/activat/i.test(text) ? 'not-activated' : 'failed', text);
  }
}

export const mailtoLink = ({ name, email, message }: ContactMessage) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subjectOf(name))}&body=${encodeURIComponent(`${message}\n\n${name}\n${email}`)}`;
