import { describe, expect, it, vi } from 'vitest';
import {
  FORMSUBMIT_ENDPOINT,
  buildContactDraft,
  buildFormSubmitPayload,
  parseFormSubmitResult,
  sendContactMessage,
  validateContactInput,
} from '../contact';
import { PROFILE } from '../../data/portfolio';

describe('Direct contact form helper', () => {
  it('validates required name, message, and optional email format', () => {
    expect(validateContactInput({ name: '', email: '', message: 'Hi' })).toBeTruthy();
    expect(validateContactInput({ name: 'Alex', email: '', message: '   ' })).toBeTruthy();
    expect(validateContactInput({ name: 'Alex', email: 'not-an-email', message: 'Hi' })).toBeTruthy();
    expect(validateContactInput({ name: 'Alex', email: '', message: 'Hello there' })).toBeNull();
    expect(validateContactInput({ name: 'Alex', email: 'alex@example.com', message: 'Hello' })).toBeNull();
    expect(validateContactInput({ name: 'Alex', email: '', message: 'a'.repeat(4001) })).toBeTruthy();
  });

  it('omits empty _replyto and includes _replyto when email is provided', () => {
    const withoutEmail = buildFormSubmitPayload({
      name: '  Alex  ',
      email: '   ',
      topic: 'Freelance Project',
      message: 'Let us build something.',
      honey: '',
    });
    expect(withoutEmail._replyto).toBeUndefined();
    expect(withoutEmail.email).toBeUndefined();
    expect(withoutEmail._subject).toBe('[Portfolio] Freelance Project from Alex');
    expect(withoutEmail._captcha).toBe('false');

    const withEmail = buildFormSubmitPayload({
      name: 'Alex',
      email: 'alex@example.com',
      topic: 'Say Hello',
      message: 'Hey!',
      honey: '',
    });
    expect(withEmail.email).toBe('alex@example.com');
    expect(withEmail._replyto).toBe('alex@example.com');
  });

  it('builds consistent mailto/clipboard drafts', () => {
    const draft = buildContactDraft({
      name: 'Alex',
      email: 'alex@example.com',
      topic: 'Internship / Role',
      message: 'Would love to chat.',
    });
    expect(draft.subjectText).toBe('[Portfolio] Internship / Role from Alex');
    expect(draft.bodyText).toContain('Would love to chat.');
    expect(draft.bodyText).toContain('alex@example.com');
  });

  it('parses sent, activation-required, and error responses honestly', () => {
    expect(parseFormSubmitResult(true, { success: 'true', message: 'Sent' })).toEqual({
      status: 'sent',
    });
    expect(parseFormSubmitResult(true, { success: true })).toEqual({
      status: 'sent',
    });
    const activation = parseFormSubmitResult(true, {
      success: 'false',
      message: 'This form needs Activation. Check your inbox.',
    });
    expect(activation.status).toBe('needs_activation');
    if (activation.status === 'needs_activation') {
      expect(activation.message).toContain(PROFILE.email);
    }
    expect(parseFormSubmitResult(false, { message: 'Rate limited' })).toEqual({
      status: 'error',
      message: 'Rate limited',
    });
  });

  it('silently drops honeypot spam without calling fetch', async () => {
    const mockFetch = vi.fn<typeof fetch>();
    const res = await sendContactMessage(
      { name: 'Bot', email: 'bot@spam.io', topic: 'Spam', message: 'Buy now', honey: 'filled' },
      mockFetch,
    );
    expect(res).toEqual({ status: 'sent' });
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('posts JSON to the FormSubmit AJAX endpoint with proper headers', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ success: 'true', message: 'The email was sent successfully' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const res = await sendContactMessage(
      {
        name: 'Alex',
        email: 'alex@example.com',
        topic: 'Freelance Project',
        message: 'Quick scope chat?',
        honey: '',
      },
      mockFetch,
    );

    expect(res).toEqual({ status: 'sent' });
    expect(FORMSUBMIT_ENDPOINT).toBe(`https://formsubmit.co/ajax/${PROFILE.email}`);
    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [url, init] = mockFetch.mock.calls[0];
    expect(url).toBe(FORMSUBMIT_ENDPOINT);
    expect(init?.method).toBe('POST');
    expect(init?.headers).toMatchObject({
      'Content-Type': 'application/json',
      Accept: 'application/json',
    });
  });
});
