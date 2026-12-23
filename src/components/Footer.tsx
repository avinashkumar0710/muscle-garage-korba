import React, { useState, useEffect } from 'react';
import { Phone, MessageCircle, MapPin, Copy, Check } from 'lucide-react';
import { GYM_DATA } from '../data/gymData';
import { getKorbaGymStatus } from '../utils/timeHelper';
import { copyTextSafely } from '../utils/clipboard';
import { NAV_ITEMS } from './Navbar';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCookieSettings?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  activeTab,
  setActiveTab,
  onOpenCookieSettings,
}) => {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState(getKorbaGymStatus());

  useEffect(() => {
    const timer = setInterval(() => setStatus(getKorbaGymStatus()), 30000);
    return () => clearInterval(timer);
  }, []);

  const handleCopyAddress = async () => {
    const ok = await copyTextSafely(
      `${GYM_DATA.contact.address.line1}, ${GYM_DATA.contact.address.landmark}, Transport Nagar, Korba ${GYM_DATA.pinCode}`
    );
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <footer className="bg-[#14161A] text-stone-100 border-t-4 border-[#C6E600]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-7 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5 space-y-3">
            <BrandLogo
              variant="dark"
              badgeText={`Korba · ${GYM_DATA.pinCode}`}
              hideBadgeOnSmall={false}
            />

            <p className="text-[13px] text-stone-300 leading-relaxed max-w-md">
              {GYM_DATA.contact.address.line1}, {GYM_DATA.contact.address.landmark},{' '}
              {GYM_DATA.contact.address.locality}, Korba, Chhattisgarh ({GYM_DATA.pinCode}).
            </p>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="inline-flex items-center gap-2 text-xs text-amber-300 hover:text-amber-200 transition-colors duration-150 cursor-pointer font-medium"
            >
              {copied ? (
                <Check className="w-4 h-4 text-[#C6E600]" strokeWidth={1.75} />
              ) : (
                <Copy className="w-4 h-4 text-amber-400" strokeWidth={1.75} />
              )}
              <span>{copied ? 'Address copied' : 'Copy address'}</span>
            </button>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <h4 className="text-xs font-semibold text-stone-400">Shift hours (IST)</h4>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${
                  status.isOpen
                    ? 'bg-[#222814] text-[#D4F018] border border-[#4D5E18]'
                    : 'bg-stone-800 text-stone-300 border border-stone-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    status.isOpen ? 'bg-[#C6E600]' : 'bg-amber-400'
                  }`}
                />
                {status.isOpen ? 'Open now' : 'Closed'}
              </span>
            </div>

            <p className="text-[13px] text-stone-200 font-mono tabular-nums">
              Desk:{' '}
              <a
                href={`tel:${GYM_DATA.contact.rawPhone}`}
                className="underline underline-offset-4 font-semibold text-[#D4F018] hover:text-lime-200 transition-colors"
              >
                {GYM_DATA.contact.primaryPhone}
              </a>
            </p>

            <p className="text-[13px] text-stone-300 font-mono tabular-nums leading-relaxed">
              Mon–Sat: 05:00 AM – 11:00 AM &amp; 04:00 PM – 10:00 PM
              <br />
              Sunday: Closed (maintenance)
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold text-stone-400">Contact desk</h4>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`tel:${GYM_DATA.contact.rawPhone}`}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] text-xs font-semibold text-[#14161A] transition-colors duration-150"
              >
                <Phone className="w-4 h-4" strokeWidth={1.75} />
                <span>Call</span>
              </a>

              <a
                href={GYM_DATA.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-lime-700/60 bg-lime-950/50 hover:bg-lime-900/60 text-xs font-semibold text-lime-300 transition-colors duration-150"
              >
                <MessageCircle className="w-4 h-4 text-[#C6E600]" strokeWidth={1.75} />
                <span>WhatsApp</span>
              </a>

              <a
                href={GYM_DATA.contact.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-amber-700/60 bg-amber-950/50 hover:bg-amber-900/60 text-xs font-semibold text-amber-300 transition-colors duration-150"
              >
                <MapPin className="w-4 h-4 text-amber-400" strokeWidth={1.75} />
                <span>Directions</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-5 border-t border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'bg-[#C6E600] text-[#14161A] font-semibold'
                      : 'text-stone-300 hover:text-white hover:bg-stone-800'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-400 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`hover:text-white transition-colors cursor-pointer ${
                activeTab === 'privacy' ? 'text-[#D4F018] font-semibold' : ''
              }`}
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`hover:text-white transition-colors cursor-pointer ${
                activeTab === 'terms' ? 'text-[#D4F018] font-semibold' : ''
              }`}
            >
              Terms
            </button>
            {onOpenCookieSettings && (
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Cookie settings
              </button>
            )}
            <a
              href="/sitemap.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors"
            >
              Sitemap
            </a>
            <span className="font-mono tabular-nums text-stone-400">
              © {new Date().getFullYear()} Muscle Garage, Korba
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
