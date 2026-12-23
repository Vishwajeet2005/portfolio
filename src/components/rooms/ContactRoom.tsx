import { useState, type FormEvent } from 'react';
import {
  ArrowSquareOut,
  Check,
  Copy,
  DownloadSimple,
  EnvelopeSimple,
  FileText,
  GithubLogo,
  XLogo,
} from '@phosphor-icons/react';
import { PROFILE } from '../../data/portfolio';

interface ContactRoomProps {
  onOpenResume: () => void;
  onToast: (message: string) => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactRoom({ onOpenResume, onToast }: ContactRoomProps) {
  const [copied, setCopied] = useState(false);
  const [draftCopied, setDraftCopied] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Freelance Project');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);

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

  const validate = (): string | null => {
    if (!name.trim() || !message.trim()) {
      return 'Please include your name and a short note.';
    }
    if (email.trim() && !EMAIL_RE.test(email.trim())) {
      return 'Please enter a valid email address (or leave the field blank).';
    }
    return null;
  };

  const buildDraft = () => {
    const subjectText = `[Portfolio] ${topic} from ${name.trim()}`;
    const bodyText = `Hi Vishwajeet,\n\n${message.trim()}\n\n— ${name.trim()}${
      email.trim() ? ` (${email.trim()})` : ''
    }`;
    return { subjectText, bodyText };
  };

  const handleCopyDraft = async () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const { subjectText, bodyText } = buildDraft();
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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    const { subjectText, bodyText } = buildDraft();
    window.location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(bodyText)}`;
    onToast('Opening your email app. Using webmail? Click Copy draft.');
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

      {/* Quick Message Form — honest mailto + Copy draft for webmail users */}
      <form onSubmit={handleSubmit} className="pixel-card p-4 space-y-4" noValidate>
        <div className="flex items-center gap-2 text-[#e8944f] font-pixel text-[11px]">
          <EnvelopeSimple size={15} weight="duotone" />
          <span>Send a note</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="contact-name" className="text-xs font-medium text-[#e6dfd3]">
              Your name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Rivera"
              className="pixel-input px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="contact-email" className="text-xs font-medium text-[#e6dfd3]">
              Your email (optional)
            </label>
            <input
              id="contact-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="pixel-input px-3 py-2 text-sm"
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
            onChange={(e) => setTopic(e.target.value)}
            className="pixel-input px-3 py-2 text-sm"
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
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share a quick overview of what you're building, timeline, or role..."
            className="pixel-input px-3 py-2 text-sm resize-y"
          />
          <p className="text-[11px] text-[#bbb3c9]">
            Use <strong>Open email app</strong> for desktop mail clients, or{' '}
            <strong>Copy draft</strong> if you use Gmail or Outlook in the browser.
          </p>
        </div>

        {error && (
          <p className="text-xs text-[#f29b8e]" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="pixel-btn pixel-btn-accent px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <EnvelopeSimple size={14} weight="bold" />
            <span>Open email app</span>
          </button>
          <button
            type="button"
            onClick={handleCopyDraft}
            className="pixel-btn px-4 py-2 bg-[#1c1929] text-[#f5f0e7] hover:text-[#e8944f] text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            {draftCopied ? (
              <Check size={14} className="text-[#91d9a1]" weight="bold" />
            ) : (
              <Copy size={14} />
            )}
            <span>{draftCopied ? 'Draft copied' : 'Copy draft'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
