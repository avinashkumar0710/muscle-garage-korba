/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Navbar } from './components/Navbar';
import { HeroOverview } from './components/HeroOverview';
import { Footer } from './components/Footer';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { GoogleMapsPlacesProvider } from './context/GoogleMapsPlacesContext';
import { applyPageMeta } from './data/pageMeta';
import {
  ConsentStatus,
  getStoredCookieConsent,
  saveCookieConsent,
  trackPageView,
} from './utils/analytics';

const TimingsSection = lazy(() =>
  import('./components/TimingsSection').then((m) => ({ default: m.TimingsSection }))
);
const MembershipEstimator = lazy(() =>
  import('./components/MembershipEstimator').then((m) => ({ default: m.MembershipEstimator }))
);
const TrainersSection = lazy(() =>
  import('./components/TrainersSection').then((m) => ({ default: m.TrainersSection }))
);
const MacroCalculator = lazy(() =>
  import('./components/MacroCalculator').then((m) => ({ default: m.MacroCalculator }))
);
const AmenitiesSection = lazy(() =>
  import('./components/AmenitiesSection').then((m) => ({ default: m.AmenitiesSection }))
);
const GallerySection = lazy(() =>
  import('./components/GallerySection').then((m) => ({ default: m.GallerySection }))
);
const FAQSection = lazy(() =>
  import('./components/FAQSection').then((m) => ({ default: m.FAQSection }))
);
const ReviewsSection = lazy(() =>
  import('./components/ReviewsSection').then((m) => ({ default: m.ReviewsSection }))
);
const ContactLocationSection = lazy(() =>
  import('./components/ContactLocationSection').then((m) => ({ default: m.ContactLocationSection }))
);
const PrivacyPolicySection = lazy(() =>
  import('./components/PrivacyPolicySection').then((m) => ({ default: m.PrivacyPolicySection }))
);
const TermsSection = lazy(() =>
  import('./components/TermsSection').then((m) => ({ default: m.TermsSection }))
);
const NotFoundSection = lazy(() =>
  import('./components/NotFoundSection').then((m) => ({ default: m.NotFoundSection }))
);

const VALID_PAGES = [
  'home',
  'about',
  'overview',
  'timings',
  'pricing',
  'trainers',
  'macro-calculator',
  'amenities',
  'gallery',
  'faqs',
  'reviews',
  'contact',
  'privacy',
  'terms',
];

function normalizeTab(pageId: string): string {
  if (pageId === 'about' || pageId === 'overview' || pageId === '') return 'home';
  return pageId;
}

function resolveRouteState(): { tab: string; requestedRoute?: string } {
  if (typeof window === 'undefined') return { tab: 'home' };

  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  const pathSlug = window.location.pathname.replace(/^\/+|\/+$/g, '').trim();

  if (hash) {
    if (VALID_PAGES.includes(hash)) {
      return { tab: normalizeTab(hash) };
    }
    return { tab: 'not-found', requestedRoute: `#${hash}` };
  }

  if (pathSlug) {
    if (VALID_PAGES.includes(pathSlug)) {
      return { tab: normalizeTab(pathSlug) };
    }
    return { tab: 'not-found', requestedRoute: `/${pathSlug}` };
  }

  return { tab: 'home' };
}

const PageLoaderFallback: React.FC = () => (
  <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-16">
    <div className="h-44 rounded-2xl bg-[#EAE7DD]/70 animate-pulse border border-[#DFDBD0]" />
  </div>
);

export default function App() {
  const initialRoute = resolveRouteState();
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [notFoundRoute, setNotFoundRoute] = useState<string | undefined>(initialRoute.requestedRoute);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [showCookieBanner, setShowCookieBanner] = useState(() => getStoredCookieConsent() === null);

  useEffect(() => {
    const syncFromLocation = () => {
      const resolved = resolveRouteState();
      setActiveTab(resolved.tab);
      setNotFoundRoute(resolved.requestedRoute);
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, []);

  useEffect(() => {
    const meta = applyPageMeta(activeTab);
    trackPageView(activeTab, meta.title);
  }, [activeTab]);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const navigateTo = (pageId: string) => {
    const target = VALID_PAGES.includes(pageId) ? normalizeTab(pageId) : 'not-found';
    setActiveTab(target);
    setNotFoundRoute(target === 'not-found' ? pageId : undefined);
    if (target !== 'not-found') {
      // Keep clean URLs & hash compatibility without breaking SPA refresh
      if (window.location.pathname !== '/') {
        window.history.pushState(null, '', `/#${target}`);
      } else {
        window.location.hash = target;
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookTrialScroll = () => {
    if (activeTab !== 'home') {
      setActiveTab('home');
      setNotFoundRoute(undefined);
      window.location.hash = 'home';
      setTimeout(() => {
        document.getElementById('trial-pass')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 120);
    } else {
      document.getElementById('trial-pass')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleCookieDecision = (decision: ConsentStatus) => {
    saveCookieConsent(decision);
    setShowCookieBanner(false);
  };

  const isHomePage = activeTab === 'home';

  return (
    <GoogleMapsPlacesProvider>
      <div className="min-h-screen bg-[#F7F6F2] text-[#14161A] flex flex-col font-sans selection:bg-[#C6E600] selection:text-[#14161A]">
        {gmpQuotaExceeded && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-950 px-4 py-2 text-xs text-center relative z-50">
            <span>
              Google Maps Platform quota reached. If you own this project, review the{' '}
              <a
                href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
                target="_blank"
                rel="noopener noreferrer"
                className="underline font-semibold text-amber-800 hover:text-amber-950"
              >
                Google Maps quota documentation
              </a>
              .
            </span>
          </div>
        )}

        <Navbar
          activeTab={activeTab}
          setActiveTab={navigateTo}
          onBookTrial={handleBookTrialScroll}
        />

        <main className="flex-1 bg-[#F7F6F2]">
          {isHomePage && <HeroOverview onNavigate={navigateTo} />}
          {!isHomePage && (
            <Suspense fallback={<PageLoaderFallback />}>
              {activeTab === 'timings' && <TimingsSection />}
              {activeTab === 'pricing' && <MembershipEstimator />}
              {activeTab === 'trainers' && <TrainersSection />}
              {activeTab === 'macro-calculator' && <MacroCalculator />}
              {activeTab === 'amenities' && <AmenitiesSection />}
              {activeTab === 'gallery' && <GallerySection onNavigate={navigateTo} />}
              {activeTab === 'faqs' && <FAQSection />}
              {activeTab === 'reviews' && <ReviewsSection />}
              {activeTab === 'contact' && <ContactLocationSection />}
              {activeTab === 'privacy' && (
                <PrivacyPolicySection
                  onNavigate={navigateTo}
                  onOpenCookieSettings={() => setShowCookieBanner(true)}
                />
              )}
              {activeTab === 'terms' && <TermsSection onNavigate={navigateTo} />}
              {activeTab === 'not-found' && (
                <NotFoundSection requestedRoute={notFoundRoute} onNavigate={navigateTo} />
              )}
            </Suspense>
          )}
        </main>

        <Footer
          activeTab={activeTab}
          setActiveTab={navigateTo}
          onOpenCookieSettings={() => setShowCookieBanner(true)}
        />

        <CookieConsentBanner
          visible={showCookieBanner}
          onDecision={handleCookieDecision}
          onOpenPrivacy={() => {
            setShowCookieBanner(false);
            navigateTo('privacy');
          }}
        />
      </div>
    </GoogleMapsPlacesProvider>
  );
}
