export const sanitizeText = (input: string): string => {
  if (!input) return '';
  return input
    .replace(/[<>]/g, '')
    .trim();
};

export const isRateLimited = (key: string, limitCount: number = 5, windowMs: number = 60000): boolean => {
  try {
    const now = Date.now();
    const raw = localStorage.getItem(`rate_limit_${key}`);
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const valid = timestamps.filter(t => now - t < windowMs);

    if (valid.length >= limitCount) {
      return true;
    }

    valid.push(now);
    localStorage.setItem(`rate_limit_${key}`, JSON.stringify(valid));
    return false;
  } catch {
    return false;
  }
};

export type AdviceMessageRejectionReason =
  | 'empty'
  | 'too_short'
  | 'too_long'
  | 'few_words'
  | 'filler_spam'
  | 'repeated_chars'
  | 'too_many_links'
  | 'gibberish'
  | 'duplicate';

export interface AdviceMessageValidationResult {
  valid: boolean;
  cleaned: string;
  reason?: AdviceMessageRejectionReason;
}

const STANDALONE_FILLER_PHRASES = new Set([
  'hi',
  'hii',
  'hiii',
  'hiiii',
  'hello',
  'helo',
  'hey',
  'ok',
  'okay',
  'oky',
  'test',
  'testing',
  'asdf',
  'qwerty',
  'nice',
  'good',
  'help',
  'please',
  'pls',
  'sir',
  'hello sir',
  'hi sir',
  'hey sir',
  'ok sir',
  'ok ok',
  'help me',
  'please help',
  'namaste',
  'namaskar',
  '1234',
  '12345',
  '123456',
]);

export const validateMeaningfulAdviceMessage = (
  rawInput: string,
  previousUserMessages: string[] = []
): AdviceMessageValidationResult => {
  const cleaned = sanitizeText(rawInput).replace(/\s+/g, ' ');
  if (!cleaned) {
    return { valid: false, cleaned, reason: 'empty' };
  }
  if (cleaned.length < 15) {
    return { valid: false, cleaned, reason: 'too_short' };
  }
  if (cleaned.length > 600) {
    return { valid: false, cleaned, reason: 'too_long' };
  }

  const normalizedLower = cleaned.toLowerCase().replace(/[!?.।,]+$/g, '').trim();
  if (STANDALONE_FILLER_PHRASES.has(normalizedLower)) {
    return { valid: false, cleaned, reason: 'filler_spam' };
  }

  const words = cleaned.split(/\s+/).filter((w) => w.length >= 2);
  if (words.length < 3) {
    return { valid: false, cleaned, reason: 'few_words' };
  }

  // Block repeated single character spam like aaaaaa, hhhhhhh, 111111
  if (/(.)\1{4,}/u.test(cleaned)) {
    return { valid: false, cleaned, reason: 'repeated_chars' };
  }

  // Block promo link flooding
  const urlMatches = cleaned.match(/https?:\/\/|www\.|\.com\/|\.in\//gi) || [];
  if (urlMatches.length > 1) {
    return { valid: false, cleaned, reason: 'too_many_links' };
  }

  // Ensure meaningful character ratio (letters/digits across EN/HI/BN vs symbols/punctuation)
  const alphaNumMatches = cleaned.match(/[\p{L}\p{N}]/gu) || [];
  if (alphaNumMatches.length < Math.max(10, Math.floor(cleaned.length * 0.45))) {
    return { valid: false, cleaned, reason: 'gibberish' };
  }

  // Block duplicate repeat of user's last sent message
  const lastUserMsg = previousUserMessages[previousUserMessages.length - 1];
  if (lastUserMsg && lastUserMsg.trim().toLowerCase() === cleaned.toLowerCase()) {
    return { valid: false, cleaned, reason: 'duplicate' };
  }

  return { valid: true, cleaned };
};

export const getTodayDateKey = (): string => {
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const ist = new Date(utcMs + 330 * 60000);
  const year = ist.getFullYear();
  const month = String(ist.getMonth() + 1).padStart(2, '0');
  const day = String(ist.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
