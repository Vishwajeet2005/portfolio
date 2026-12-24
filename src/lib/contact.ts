import { PROFILE } from '../data/portfolio';

export const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${PROFILE.email}`;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ContactInput {
  name: string;
  email: string;
  topic: string;
  message: string;
  honey: string;
}

export interface FormSubmitResponse {
  success?: boolean | string;
  message?: string;
}

export type SendContactOutcome =
  | { status: 'sent' }
  | { status: 'needs_activation'; message: string }
  | { status: 'error'; message: string };

export function validateContactInput(input: Pick<ContactInput, 'name' | 'email' | 'message'>): string | null {
  if (!input.name.trim() || !input.message.trim()) {
    return 'Please include your name and a short note.';
  }
  if (input.email.trim() && !EMAIL_RE.test(input.email.trim())) {
    return 'Please enter a valid email address (or leave the field blank).';
  }
  if (input.message.trim().length > 4000) {
    return 'Please keep your message under 4,000 characters.';
  }
  return null;
}

export function buildContactDraft(input: Pick<ContactInput, 'name' | 'email' | 'topic' | 'message'>) {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim();
  const cleanTopic = input.topic.trim() || 'Portfolio Inquiry';
  const cleanMessage = input.message.trim();
  const subjectText = `[Portfolio] ${cleanTopic} from ${cleanName}`;
  const bodyText = `Hi Vishwajeet,\n\n${cleanMessage}\n\n— ${cleanName}${
    cleanEmail ? ` (${cleanEmail})` : ''
  }`;
  return { subjectText, bodyText };
}

export function buildFormSubmitPayload(input: ContactInput): Record<string, string> {
  const cleanName = input.name.trim();
  const cleanEmail = input.email.trim();
  const cleanTopic = input.topic.trim() || 'Portfolio Inquiry';
  const cleanMessage = input.message.trim();

  const payload: Record<string, string> = {
    name: cleanName,
    topic: cleanTopic,
    message: cleanMessage,
    _subject: `[Portfolio] ${cleanTopic} from ${cleanName}`,
    _template: 'table',
    _captcha: 'false',
    _honey: input.honey,
  };

  if (cleanEmail) {
    payload.email = cleanEmail;
    payload._replyto = cleanEmail;
  }

  return payload;
}

export function parseFormSubmitResult(ok: boolean, data: FormSubmitResponse | null): SendContactOutcome {
  const msg = typeof data?.message === 'string' ? data.message : '';
  const successFlag = data?.success === true || data?.success === 'true';

  if (/activat/i.test(msg)) {
    return {
      status: 'needs_activation',
      message:
        `One-time setup needed: check ${PROFILE.email} (including Spam) for the FormSubmit "Activate Form" email and click the link. You can use Copy draft or Email app in the meantime.`,
    };
  }

  if (ok && successFlag) {
    return { status: 'sent' };
  }

  return {
    status: 'error',
    message:
      msg ||
      'Could not send right now. Please try Copy draft or open your email app instead.',
  };
}

export async function sendContactMessage(
  input: ContactInput,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 12000,
): Promise<SendContactOutcome> {
  // Silently drop automated submissions that filled the hidden honeypot field.
  if (input.honey.trim()) {
    return { status: 'sent' };
  }

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(FORMSUBMIT_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(buildFormSubmitPayload(input)),
      signal: controller.signal,
    });

    let data: FormSubmitResponse | null = null;
    try {
      data = (await res.json()) as FormSubmitResponse;
    } catch {
      data = null;
    }

    return parseFormSubmitResult(res.ok, data);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        status: 'error',
        message: 'Request timed out. Please try again, or use Copy draft / Email app.',
      };
    }
    return {
      status: 'error',
      message:
        'Network error (an ad blocker or offline connection may be blocking formsubmit.co). Try Copy draft or Email app instead.',
    };
  } finally {
    globalThis.clearTimeout(timer);
  }
}
