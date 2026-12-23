import { redactSecrets } from './secretGuard';

export type ConsentStatus = 'accepted' | 'essential';

export interface CookieConsentRecord {
  status: ConsentStatus;
  updatedAt: string;
}

export const COOKIE_CONSENT_KEY = 'mg_korba_cookie_consent_v1';

interface GtagWindow extends Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
  __mgVitals?: {
    lcpMs?: number;
    fcpMs?: number;
    cls?: number;
  };
}

let gaScriptInjected = false;
let vitalsObserverAttached = false;

export function getStoredCookieConsent(): CookieConsentRecord | null {
  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentRecord>;
    if (parsed.status === 'accepted' || parsed.status === 'essential') {
      return {
        status: parsed.status,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCookieConsent(status: ConsentStatus): CookieConsentRecord {
  const record: CookieConsentRecord = {
    status,
    updatedAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }

  if (status === 'accepted') {
    initAnalytics();
  }
  return record;
}

function getGaMeasurementId(): string {
  const raw = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  return /^G-[A-Z0-9]+$/i.test(raw) ? raw : '';
}

export function initAnalytics(): void {
  if (typeof window === 'undefined') return;
  const win = window as GtagWindow;
  const consent = getStoredCookieConsent();
  if (consent?.status !== 'accepted') return;

  const measurementId = getGaMeasurementId();
  if (measurementId && !gaScriptInjected) {
    gaScriptInjected = true;
    win.dataLayer = win.dataLayer || [];
    win.gtag = function gtag(...args: unknown[]) {
      win.dataLayer?.push(args);
    };
    win.gtag('js', new Date());
    win.gtag('config', measurementId, {
      anonymize_ip: true,
      send_page_view: false,
    });

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);
  }

  attachWebVitalsObserver();
}

export function attachWebVitalsObserver(): void {
  if (typeof window === 'undefined' || vitalsObserverAttached || !('PerformanceObserver' in window)) {
    return;
  }
  vitalsObserverAttached = true;
  const win = window as GtagWindow;
  win.__mgVitals = win.__mgVitals || {};

  try {
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const last = entries[entries.length - 1];
      if (last && win.__mgVitals) {
        win.__mgVitals.lcpMs = Math.round(last.startTime);
      }
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as Array<PerformanceEntry & { hadRecentInput?: boolean; value?: number }>) {
        if (!entry.hadRecentInput && typeof entry.value === 'number') {
          clsValue += entry.value;
          if (win.__mgVitals) {
            win.__mgVitals.cls = Number(clsValue.toFixed(4));
          }
        }
      }
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });

    const paintObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint' && win.__mgVitals) {
          win.__mgVitals.fcpMs = Math.round(entry.startTime);
        }
      }
    });
    paintObserver.observe({ type: 'paint', buffered: true });
  } catch {
    // PerformanceObserver types may be partially unsupported in some environments
  }
}

export function trackPageView(pageId: string, title: string): void {
  if (typeof window === 'undefined') return;
  const win = window as GtagWindow;
  if (getStoredCookieConsent()?.status !== 'accepted') return;

  if (typeof win.gtag === 'function') {
    win.gtag('event', 'page_view', {
      page_title: title,
      page_path: pageId === 'home' ? '/' : `/${pageId}`,
    });
  }
}

export function trackEvent(eventName: string, params: Record<string, string | number | boolean> = {}): void {
  if (typeof window === 'undefined') return;
  const win = window as GtagWindow;
  if (getStoredCookieConsent()?.status !== 'accepted') return;

  const safeParams: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(params)) {
    safeParams[k] = typeof v === 'string' ? redactSecrets(v) : v;
  }

  if (typeof win.gtag === 'function') {
    win.gtag('event', eventName, safeParams);
  }
}
