import React from 'react';
import { Cookie, Check, X } from 'lucide-react';
import { ConsentStatus } from '../utils/analytics';

interface CookieConsentBannerProps {
  visible: boolean;
  onDecision: (status: ConsentStatus) => void;
  onOpenPrivacy: () => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  visible,
  onDecision,
  onOpenPrivacy,
}) => {
  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-label="Cookie consent notice"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-50 rounded-2xl bg-[#14161A] text-stone-100 border border-[#C6E600]/45 shadow-2xl p-4 sm:p-5 space-y-3.5"
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#222814] border border-[#4D5E18] text-[#D4F018] flex items-center justify-center shrink-0 mt-0.5">
          <Cookie className="w-4 h-4" strokeWidth={1.75} />
        </div>
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-white">Privacy &amp; cookie preferences</h2>
          <p className="text-xs text-stone-300 leading-relaxed">
            We store essential local preferences (your saved reviews and shift filters) plus optional performance analytics.{' '}
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="underline text-amber-300 hover:text-amber-200 font-medium cursor-pointer"
            >
              Privacy Policy
            </button>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 pt-0.5">
        <button
          type="button"
          onClick={() => onDecision('essential')}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-700 bg-stone-800/90 hover:bg-stone-800 text-xs font-semibold text-stone-200 cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Essential only</span>
        </button>
        <button
          type="button"
          onClick={() => onDecision('accepted')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] text-xs font-semibold text-[#14161A] cursor-pointer transition-colors"
        >
          <Check className="w-3.5 h-3.5" strokeWidth={2} />
          <span>Accept all</span>
        </button>
      </div>
    </aside>
  );
};
