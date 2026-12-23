import React from 'react';
import { ShieldCheck, ArrowRight, Mail, Phone } from 'lucide-react';
import { GYM_DATA } from '../data/gymData';

interface PrivacyPolicySectionProps {
  onNavigate?: (tabId: string) => void;
  onOpenCookieSettings?: () => void;
}

export const PrivacyPolicySection: React.FC<PrivacyPolicySectionProps> = ({
  onNavigate,
  onOpenCookieSettings,
}) => {
  return (
    <section id="privacy" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[980px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="pb-5 border-b border-slate-200 space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-900 bg-lime-100 border border-lime-300 px-2.5 py-0.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-lime-800" strokeWidth={1.75} />
            Privacy &amp; Data Practices
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-slate-900">
            Privacy Policy
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-mono">
            Last updated: December 23, 2026 · Muscle Garage Korba (RC 112B, Krishna Nagar / Transport Nagar)
          </p>
        </div>

        <div className="mg-card rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Information collected on this website</h2>
            <p>
              This guide is designed with data minimization in mind. Calculators (BMI, BMR, TDEE, and daily macro breakdown) run completely inside your browser—your weight, height, age, and dietary preferences are not uploaded to a Muscle Garage server.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Trial passes, WhatsApp inquiries &amp; direct calls</h2>
            <p>
              When you submit the 1-day trial form or Contact inquiry form, the details you type (name, contact number, training goal, preferred shift) are formatted directly into a pre-filled WhatsApp message to the gym front desk (
              <span className="font-mono text-slate-900">{GYM_DATA.contact.primaryPhone}</span>
              ). Once you send a chat in WhatsApp, WhatsApp’s own privacy terms apply.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Local browser storage &amp; cookies</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Essential storage:</strong> Stores your cookie consent choice (
                <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded">mg_korba_cookie_consent_v1</code>
                ), local member reviews you submit in your browser (
                <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded">muscle_garage_user_reviews_v1</code>
                ), and anti-spam cooldown timestamps in <code className="text-xs bg-stone-100 px-1.5 py-0.5 rounded">sessionStorage</code>.
              </li>
              <li>
                <strong>Optional analytics:</strong> Anonymous page view and Core Web Vitals performance telemetry only activate if you click <strong>Accept all</strong> in the cookie consent banner. Choosing <strong>Essential only</strong> keeps analytics disabled.
              </li>
            </ul>
            {onOpenCookieSettings && (
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#14161A] text-[#D4F018] text-xs font-semibold cursor-pointer hover:bg-[#1F2329] transition-colors"
              >
                Update cookie preferences
              </button>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Third-party services</h2>
            <p>
              Our Location page embeds Google Maps and may load verified Place details via Google Maps Platform so visitors can verify directions to Transport Nagar, Korba. Web typography loads via Google Fonts.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">5. Contact for privacy questions</h2>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={`mailto:${GYM_DATA.contact.email}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-lime-100 border border-lime-300 text-lime-950 text-xs font-semibold hover:bg-lime-200 transition-colors"
              >
                <Mail className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{GYM_DATA.contact.email}</span>
              </a>
              <a
                href={`tel:${GYM_DATA.contact.rawPhone}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs font-semibold hover:bg-amber-100 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>{GYM_DATA.contact.primaryPhone}</span>
              </a>
            </div>
          </div>

          {onNavigate && (
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('terms')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-800 hover:text-[#14161A] cursor-pointer"
              >
                <span>Read Terms &amp; Conditions</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-stone-50 hover:bg-stone-100 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                Back to Overview
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
