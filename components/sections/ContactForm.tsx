'use client';
import { useId, useState } from 'react';

// mailto links longer than about 2,000 characters are cut off by some email apps.
// The limit is checked on the encoded link, since encoding can triple the length.
const MAX_MESSAGE = 1200;
const MAX_LINK = 1900;

/**
 * The contact form. A static site cannot send mail, so it writes the message into
 * the visitor's own email app, addressed to Kavin. Every value is URL-encoded, so
 * nothing typed here can add recipients or headers to the draft.
 */
export function ContactForm({ email }: { email: string }) {
  const id = useId();
  const [state, setState] = useState<'idle' | 'sent' | 'long'>('idle');
  const off = !email;

  return (
    <form
      className="contact-form"
      aria-describedby={`${id}-note`}
      onChange={() => state !== 'idle' && setState('idle')}
      onSubmit={(e) => {
        e.preventDefault();
        if (off) return;
        const f = new FormData(e.currentTarget);
        const v = (k: string) => String(f.get(k) ?? '').trim();
        const subject = `${v('type') || 'New project'}, from ${v('name')}`;
        const lines = [v('message'), '', `Name: ${v('name')}`, `Email: ${v('email')}`];
        if (v('type')) lines.push(`Project type: ${v('type')}`);
        if (v('budget')) lines.push(`Budget: ${v('budget')}`);
        const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
        if (href.length > MAX_LINK) {
          setState('long');
          return;
        }
        window.location.href = href;
        setState('sent');
      }}
    >
      <fieldset disabled={off}>
        <legend className="sr-only">Send Kavin a message</legend>
        <div className="field">
          <label htmlFor={`${id}-name`}>Full name</label>
          <input id={`${id}-name`} name="name" autoComplete="name" required maxLength={80} placeholder="Your name" />
        </div>
        <div className="field">
          <label htmlFor={`${id}-email`}>Email address</label>
          <input id={`${id}-email`} name="email" type="email" autoComplete="email" required maxLength={120} placeholder="Your email address" />
        </div>
        <div className="field">
          <label htmlFor={`${id}-type`}>Project type</label>
          <input id={`${id}-type`} name="type" maxLength={80} placeholder="What are you looking to create?" />
        </div>
        <div className="field">
          <label htmlFor={`${id}-budget`}>
            Project budget <span className="optional">(optional)</span>
          </label>
          <input id={`${id}-budget`} name="budget" maxLength={60} placeholder="An estimated budget" />
        </div>
        <div className="field field-wide">
          <label htmlFor={`${id}-message`}>Message</label>
          <textarea id={`${id}-message`} name="message" required rows={4} maxLength={MAX_MESSAGE} placeholder="Share your ideas, goals or challenges." />
        </div>
        <button type="submit" className="btn btn-primary">
          Start a conversation
        </button>
      </fieldset>
      <p id={`${id}-note`} className="form-note" role="status">
        {off
          ? 'The form opens once an email address is added.'
          : state === 'long'
            ? 'That message is too long for an email link. Please shorten it, or write to ' + email + ' directly.'
            : state === 'sent'
              ? 'Your email app should open with the message ready to send. If nothing opened, write to ' + email + ' directly.'
              : 'Sending opens your email app with the message written for you.'}
      </p>
    </form>
  );
}
