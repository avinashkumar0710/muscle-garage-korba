/**
 * Forces HTTPS in non-local browser environments without breaking localhost or private LAN previews.
 */
export function enforceHttps(): void {
  if (typeof window === 'undefined') return;
  const { protocol, hostname, href } = window.location;
  if (protocol !== 'http:') return;

  const isLocalHost =
    hostname === 'localhost' ||
    hostname === '0.0.0.0' ||
    hostname.endsWith('.local') ||
    /^127\.|^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname);

  if (!isLocalHost) {
    window.location.replace(href.replace(/^http:/i, 'https:'));
  }
}
