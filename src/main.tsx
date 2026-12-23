import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { enforceHttps } from './utils/security';
import { redactSecrets } from './utils/secretGuard';
import { attachWebVitalsObserver, initAnalytics } from './utils/analytics';

enforceHttps();
attachWebVitalsObserver();
initAnalytics();

// Global Tier 1 Google Maps Platform auth & tile-quota listener
(window as unknown as {gm_authFailure?: () => void}).gm_authFailure = () => {
  window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
};

const origConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const sanitizedArgs = args.map((arg) => (typeof arg === 'string' || arg instanceof Error ? redactSecrets(arg) : arg));
  origConsoleError.apply(console, sanitizedArgs);
  const msg = sanitizedArgs.map((a) => String(a)).join(' ');
  if (
    msg.includes('OverQuotaMapError') ||
    (msg.includes('QuotaExceededError') && msg.toLowerCase().includes('google'))
  ) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
};

createRoot(document.getElementById('root')!).render(<App />);

