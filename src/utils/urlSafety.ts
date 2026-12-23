/**
 * Validates and normalizes an external URL so only safe HTTP/HTTPS links are rendered in href/src attributes.
 * Rejects javascript:, data:, vbscript:, and malformed URLs.
 */
export function sanitizeHttpUrl(rawUrl?: string | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Normalize protocol-relative URLs returned by Google Places authorAttributions (e.g. //maps.google.com/...)
  const normalized = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;

  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
