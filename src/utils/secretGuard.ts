/**
 * Client-side secret protection & redaction utilities.
 * Ensures server-only keys never sit in client state, error banners, or console output.
 */

const SECRET_PATTERNS: RegExp[] = [
  /AIza[0-9A-Za-z\-_]{20,}/g,
  /([?&](?:key|api_key|token|secret)=)[^&\s]+/gi,
  /(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/gi,
];

/**
 * Redacts potential API key or token substrings before rendering error messages or logging telemetry.
 */
export function redactSecrets(input: unknown): string {
  const raw =
    input instanceof Error
      ? `${input.name}: ${input.message}`
      : typeof input === 'string'
      ? input
      : String(input ?? '');

  return SECRET_PATTERNS.reduce(
    (acc, pattern) =>
      acc.replace(pattern, (match, prefix?: string) => (prefix ? `${prefix}[REDACTED]` : '[REDACTED_KEY]')),
    raw
  );
}

/**
 * Reads an optional public browser Maps key while ensuring empty/placeholder values do not expose invalid creds.
 * Production deployments should prefer a referrer-restricted key or server-side proxy at /api/places.
 */
export function getRestrictedMapsBrowserKey(): string {
  const raw = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
  if (!raw || raw.startsWith('MY_') || raw.includes('PLACEHOLDER')) {
    return '';
  }
  return raw;
}
