import { useRef, useState } from 'react';

const COOLDOWN_PREFIX = 'mg_form_last_submit_';
const LINK_SPAM_PATTERN =
  /(https?:\/\/|www\.|<script|<\/script|href=|\[url=|\b(casino|crypto\s*signal|whatsapp\s*bot|viagra|loan\s*offer)\b)/i;

export interface SpamValidationInput {
  texts?: string[];
  phone?: string;
  phoneRequired?: boolean;
  minCommentLength?: number;
  comment?: string;
}

export interface SpamValidationResult {
  ok: boolean;
  silentDrop?: boolean;
  error?: string;
}

export function sanitizeTextInput(value: string, maxLength = 500): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

export function useFormSpamGuard(formId: string, cooldownSeconds = 30) {
  const [honeypot, setHoneypot] = useState('');
  const [spamError, setSpamError] = useState<string | null>(null);
  const mountedAtRef = useRef<number>(Date.now());

  const validate = ({
    texts = [],
    phone,
    phoneRequired = false,
    minCommentLength,
    comment,
  }: SpamValidationInput): SpamValidationResult => {
    setSpamError(null);

    // 1. Honeypot field must stay blank for human users
    if (honeypot.trim().length > 0) {
      return { ok: false, silentDrop: true };
    }

    // 2. Automated instant submission check
    if (Date.now() - mountedAtRef.current < 1200) {
      const msg = 'Please review your details before submitting.';
      setSpamError(msg);
      return { ok: false, error: msg };
    }

    // 3. Per-form submission rate limiter
    try {
      const rawLast = sessionStorage.getItem(`${COOLDOWN_PREFIX}${formId}`);
      if (rawLast) {
        const elapsedSec = (Date.now() - Number(rawLast)) / 1000;
        if (elapsedSec < cooldownSeconds) {
          const waitSec = Math.max(1, Math.ceil(cooldownSeconds - elapsedSec));
          const msg = `Please wait ${waitSec}s before sending another request.`;
          setSpamError(msg);
          return { ok: false, error: msg };
        }
      }
    } catch {
      // Ignore sessionStorage restrictions
    }

    // 4. Block spam URLs or injected scripts in any text input
    for (const field of texts) {
      if (LINK_SPAM_PATTERN.test(field)) {
        const msg = 'Links and promotional URLs are not permitted in form submissions.';
        setSpamError(msg);
        return { ok: false, error: msg };
      }
    }

    // 5. Phone digit validation when supplied or required
    if (phone !== undefined) {
      const digits = phone.replace(/\D/g, '');
      if ((phoneRequired || digits.length > 0) && (digits.length < 10 || digits.length > 13)) {
        const msg = 'Enter a valid 10-digit mobile or WhatsApp number.';
        setSpamError(msg);
        return { ok: false, error: msg };
      }
    }

    // 6. Minimum content length for reviews
    if (minCommentLength !== undefined && comment !== undefined) {
      if (sanitizeTextInput(comment).length < minCommentLength) {
        const msg = `Please write at least ${minCommentLength} characters of feedback.`;
        setSpamError(msg);
        return { ok: false, error: msg };
      }
    }

    return { ok: true };
  };

  const recordSuccess = () => {
    setSpamError(null);
    try {
      sessionStorage.setItem(`${COOLDOWN_PREFIX}${formId}`, String(Date.now()));
    } catch {
      // Ignore sessionStorage restrictions
    }
  };

  return {
    honeypot,
    setHoneypot,
    spamError,
    setSpamError,
    validate,
    recordSuccess,
  };
}
