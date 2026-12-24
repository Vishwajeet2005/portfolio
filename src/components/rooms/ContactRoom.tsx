import { useState, type FormEvent } from 'react';
import {
  ArrowSquareOut,
  Check,
  CircleNotch,
  Copy,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  GithubLogo,
  PaperPlaneTilt,
  WarningCircle,
  XLogo,
} from '@phosphor-icons/react';
import { PROFILE } from '../../data/portfolio';
import {
  buildContactDraft,
  sendContactMessage,
  validateContactInput,
} from '../../lib/contact';

interface ContactRoomProps {
  onOpenResume: () => void;
  onToast: (message: string) => void;
}

type SubmitState = 'idle' | 'sending' | 'sent' | 'needs_activation';

export function ContactRoom({ onOpenResume, onToast }: ContactRoomProps) {
  const [copied, setCopied] = useState(false);
  const [draftCopied, setDraftCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Freelance Project');
  const [message, setMessage] = useState('');
  const [honey, setHoney] = useState('');
  const [status, setStatus] = useState<SubmitState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      onToast('Email copied to clipboard.');
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onToast(`Copy email: ${PROFILE.email}`);
    }
  };

  const handleCopyDraft = async () => {
    const err = validateContactInput({ name, email, message });
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const { subjectText, bodyText } = buildContactDraft({ name, email, topic, message });
    try {
      await navigator.clipboard.writeText(
        `To: ${PROFILE.email}\nSubject: ${subjectText}\n\n${bodyText}`,
      );
      setDraftCopied(true);
      onToast('Email draft copied — paste straight into Gmail or Outlook.');
      window.setTimeout(() => setDraftCopied(false), 2200);
    } catch {
      onToast(`Copy email directly: ${PROFILE.email}`);
    }
  };

  const handleOpenMailApp = () => {
    const err = validateContactInput({ name, email, message });
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const { subjectText, bodyText } = buildContactDraft({ name, email, topic, message });
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
    onToast('Opening your email app. Using webmail? Click Copy draft.');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    const err = validateContactInput({ name, email, message });
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    setNotice(null);
    setStatus('sending');

    const result = await sendContactMessage({ name, email, topic, message, honey });
    if (result.status === 'sent') {
      setStatus('sent');
      setName('');
      setEmail('');
      setTopic('Freelance Project');
      setMessage('');
      setHoney('');
      onToast('Message sent! Thanks for reaching out.');
      return;
    }
    if (result.status === 'needs_activation') {
      setStatus('needs_activation');
      setNotice(result.message);
      onToast('Check your inbox for the one-time FormSubmit activation link.');
      return;
    }
    setStatus('idle');
    setError(result.message);
  };

  return (
    <div className="space-y-6">
      <div className="pixel-card p-4 space-y-3">
        <div className="text-sm font-semibold text-[#f5f0e7]">
          {PROFILE.availability}
        </div>
        <p className="text-sm text-[#d6cfe0] leading-relaxed">
          Reach out for backend &amp; AI engineering internships, open-source collaborations,
          or scoped freelance sprints.
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="pixel-btn px-3 py-2 bg-[#1c1929] text-[#f5f0e7] text-xs font-mono-code flex items-center gap-2 cursor-pointer"
          >
            {copied ? (
              <Check size={14} className="text-[#91d9a1]" weight="bold" />
            ) : (
              <Copy size={14} className="text-[#e8944f]" />
            )}
            <span>{PROFILE.email}</span>
          </button>

          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="pixel-btn px-3 py-2 bg-[#1c1929] text-[#f5f0e7] hover:text-[#e8944f] text-xs flex items-center gap-1.5"
          >
            <GithubLogo size={14} weight="fill" />
            <span>GitHub</span>
            <ArrowSquareOut size={11} />
          </a>

          <a
            href={PROFILE.twitterUrl}
            target="_blank"
            rel="noreferrer"
            className="pixel-btn px-3 py-2 bg-[#1c1929] text-[#f5f0e7] hover:text-[#e8944f] text-xs flex items-center gap-1.5"
          >
            <XLogo size={14} weight="bold" />
            <span>{PROFILE.twitterHandle}</span>
            <ArrowSquareOut size={11} />
          </a>

          <button
            type="button"
            onClick={onOpenResume}
            className="pixel-btn px-3 py-2 bg-[#1c1929] text-[#f5f0e7] hover:text-[#e8944f] text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <FileText size={14} />
            <span>Resume</span>
          </button>

          <a
            href={PROFILE.resumePdfUrl}
            download="Vishwajeet_Borade_Resume.pdf"
            className="pixel-btn px-3 py-2 bg-[#1c1929] text-[#f5f0e7] hover:text-[#e8944f] text-xs flex items-center gap-1.5"
          >
            <DownloadSimple size={14} weight="bold" />
            <span>Download PDF</span>
          </a>
        </div>
      </div>

      {/* Quick Message Form — direct send via FormSubmit AJAX, with Copy draft & Email app fallbacks */}
      {status === 'sent' ? (
        <div
          className="pixel-card p-5 space-y-3 border-[#4f9f72] bg-[#162720]"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-2 text-[#91d9a1] font-pixel text-[11px]">
            <Check size={15} weight="bold" />
            <span>Message delivered</span>
          </div>
          <p className="text-sm text-[#e6f7ec] leading-relaxed">
            Thanks for reaching out! Your note was sent directly to{' '}
            <span className="font-mono-code text-[#b7f0ca]">{PROFILE.email}</span> without
            leaving the page.
          </p>
          <button
            type="button"
            onClick={() => setStatus('idle')}
            className="pixel-btn px-3.5 py-2 bg-[#1e352b] text-[#f5f0e7] hover:text-[#91d9a1] text-xs font-medium cursor-pointer"
          >
            Send another note
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="pixel-card p-4 space-y-4" noValidate>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
              <PaperPlaneTilt size={15} weight="duotone" />
              <span>Send a note</span>
            </div>
            <span className="text-[11px] text-[#bbb3c9]">Direct send</span>
          </div>

          {/* Honeypot spam trap — invisible to real users */}
          <input
            type="text"
            name="_honey"
            value={honey}
            onChange={(e) => setHoney(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-name" className="text-xs font-medium text-[#e6dfd3]">
                Your name
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                disabled={status === 'sending'}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Rivera"
                className="pixel-input px-3 py-2 text-sm disabled:opacity-60"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="contact-email" className="text-xs font-medium text-[#e6dfd3]">
                Your email (for replies)
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                disabled={status === 'sending'}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@company.com"
                className="pixel-input px-3 py-2 text-sm disabled:opacity-60"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="contact-topic" className="text-xs font-medium text-[#e6dfd3]">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              disabled={status === 'sending'}
              onChange={(e) => setTopic(e.target.value)}
              className="pixel-input px-3 py-2 text-sm disabled:opacity-60"
            >
              <option value="Freelance Project">Freelance Project</option>
              <option value="Internship / Role">Internship / Role</option>
              <option value="Open Source Collaboration">Open Source Collaboration</option>
              <option value="Say Hello">Say Hello</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="contact-message" className="text-xs font-medium text-[#e6dfd3]">
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              value={message}
              disabled={status === 'sending'}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share a quick overview of what you're building, timeline, or role..."
              className="pixel-input px-3 py-2 text-sm resize-y disabled:opacity-60"
            />
            <p className="text-[11px] text-[#bbb3c9]">
              Sends straight to {PROFILE.email} — no email app needed.{' '}
              <strong>Copy draft</strong> and <strong>Email app</strong> stay available below.
            </p>
          </div>

          {notice && (
            <div
              className="flex items-start gap-2 rounded-[2px] border border-[#b58742] bg-[#2a2117] px-3 py-2.5 text-xs text-[#f6d7a0]"
              role="status"
            >
              <WarningCircle size={15} weight="fill" className="shrink-0 mt-0.5 text-[#f0b45a]" />
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <p className="text-xs text-[#f29b8e]" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={status === 'sending'}
              className="pixel-btn pixel-btn-accent px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {status === 'sending' ? (
                <CircleNotch size={14} weight="bold" className="animate-spin" />
              ) : (
                <PaperPlaneTilt size={14} weight="bold" />
              )}
              <span>{status === 'sending' ? 'Sending...' : 'Send message'}</span>
            </button>
            <button
              type="button"
              onClick={handleCopyDraft}
              disabled={status === 'sending'}
              className="pixel-btn px-3.5 py-2 bg-[#1c1929] text-[#f5f0e7] hover:text-[#e8944f] text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {draftCopied ? (
                <Check size={14} className="text-[#91d9a1]" weight="bold" />
              ) : (
                <Copy size={14} />
              )}
              <span>{draftCopied ? 'Draft copied' : 'Copy draft'}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenMailApp}
              disabled={status === 'sending'}
              className="pixel-btn px-3.5 py-2 bg-[#1c1929] text-[#f5f0e7] hover:text-[#e8944f] text-xs font-medium flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <EnvelopeSimple size={14} />
              <span>Email app</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
