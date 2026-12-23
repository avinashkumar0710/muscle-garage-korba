import React, { useState, useRef } from 'react';
import {
  Phone,
  MessageCircle,
  MapPin,
  Navigation,
  Copy,
  Check,
  ExternalLink,
  Send,
  Building,
  Compass,
  Car,
  Train,
  Clock,
} from 'lucide-react';
import { Map as GoogleMap, AdvancedMarker, Pin, InfoWindow } from '@vis.gl/react-google-maps';
import { GYM_DATA } from '../data/gymData';
import { useGoogleMapsPlaces } from '../context/GoogleMapsPlacesContext';
import { copyTextSafely } from '../utils/clipboard';
import { sanitizeTextInput, useFormSpamGuard } from '../utils/spamProtection';
import { trackEvent } from '../utils/analytics';

const DEFAULT_KORBA_CENTER = GYM_DATA.contact.coordinates;

export const ContactLocationSection: React.FC = () => {
  const { hasApiKey, placeInfo } = useGoogleMapsPlaces();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [inquiryName, setInquiryName] = useState('');
  const [inquiryGoal, setInquiryGoal] = useState('Muscle building & hypertrophy');
  const [inquiryShift, setInquiryShift] = useState('Evening Shift (4:00 PM – 10:00 PM)');
  const [inquiryPhone, setInquiryPhone] = useState('');
  const [inquirySubmitted, setInquirySubmitted] = useState(false);
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);
  const whatsappLinkRef = useRef<HTMLAnchorElement>(null);
  const inquirySpamGuard = useFormSpamGuard('contact_inquiry', 30);

  const mapCenter = placeInfo?.location ?? DEFAULT_KORBA_CENTER;
  const resolvedMapsUrl = placeInfo?.googleMapsUri || GYM_DATA.contact.googleMapsUrl;

  const handleCopy = async (text: string, field: string) => {
    const ok = await copyTextSafely(text);
    if (ok) {
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2500);
    }
  };

  const buildWhatsAppInquiryUrl = () => {
    const cleanName = sanitizeTextInput(inquiryName, 80) || 'Visitor';
    const cleanPhone = sanitizeTextInput(inquiryPhone, 20) || 'Not provided';
    const text = `Muscle Garage Korba Inquiry\n\nName: ${cleanName}\nPhone: ${cleanPhone}\nGoal: ${inquiryGoal}\nPreferred shift: ${inquiryShift}\n\nPlease share membership fee details and trial availability.`;
    return `https://wa.me/${GYM_DATA.contact.rawPhone}?text=${encodeURIComponent(text)}`;
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTextInput(inquiryName, 80);
    const cleanPhone = sanitizeTextInput(inquiryPhone, 20);
    if (!cleanName) return;

    const check = inquirySpamGuard.validate({
      texts: [cleanName],
      phone: cleanPhone,
      phoneRequired: false,
    });
    if (!check.ok) {
      if (check.silentDrop) {
        setInquirySubmitted(true);
      }
      return;
    }

    inquirySpamGuard.recordSuccess();
    setInquirySubmitted(true);
    trackEvent('whatsapp_inquiry', { goal: inquiryGoal, shift: inquiryShift });
    if (whatsappLinkRef.current) {
      whatsappLinkRef.current.href = buildWhatsAppInquiryUrl();
      whatsappLinkRef.current.click();
    }
  };

  const routes = [
    {
      from: 'Transport Nagar Chowk',
      distance: '~600 m',
      time: '2 min drive / 7 min walk',
      directions:
        'Head towards Krishna Nagar / RSS Nagar road near Subhash Chowk. Locate Kapileshwar Mahadev Nath Mandir; Muscle Garage (RC 112B) sits directly across from the temple.',
      icon: Car,
      accent: 'bg-lime-100 text-lime-800 border-lime-300',
    },
    {
      from: 'Korba Railway Station',
      distance: '~4.8 km',
      time: '10–12 min by auto',
      directions:
        'Follow Station Road towards Transport Nagar. Turn into the Krishna Nagar / RSS Nagar street at the Subhash Chowk junction.',
      icon: Train,
      accent: 'bg-[#14161A] text-[#D4F018] border-[#2C313A]',
    },
    {
      from: 'Kosabadi / CSEB Colony',
      distance: '~3.5 km',
      time: '8 min drive',
      directions:
        'Cross towards Transport Nagar via the bypass road, continue past Subhash Chowk, and turn opposite Kapileshwar Mahadev Nath Mandir.',
      icon: Compass,
      accent: 'bg-amber-100 text-amber-900 border-amber-300',
    },
  ];

  return (
    <section id="contact" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="pb-5 border-b border-slate-200 space-y-2">
          <span className="inline-block text-xs font-semibold text-lime-900 bg-lime-100 border border-lime-300 px-2.5 py-0.5 rounded-full">
            Transport Nagar · Korba
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
            Location &amp; contact
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl">
            Reach the front desk by phone or WhatsApp, inspect the Transport Nagar pin on Google Maps, or browse equipment photos.
          </p>
        </div>

        {/* Main Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Phone Card */}
            <div className="mg-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <span className="text-xs font-medium text-slate-500">Front desk &amp; WhatsApp</span>
                  <div className="font-mono font-bold text-2xl sm:text-3xl mt-1 text-slate-900 tabular-nums">
                    {placeInfo?.nationalPhoneNumber || GYM_DATA.contact.primaryPhone}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">
                    Admissions, timing checks, and EnterGYM registration
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <a
                    href={`tel:${GYM_DATA.contact.rawPhone}`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-xs font-semibold transition-colors"
                  >
                    <Phone className="w-4 h-4" strokeWidth={1.75} />
                    <span>Call desk</span>
                  </a>

                  <a
                    href={GYM_DATA.contact.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#14161A] bg-[#14161A] hover:bg-[#1F2329] text-white text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#D4F018]" strokeWidth={1.75} />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500">Direct line</span>
                <button
                  type="button"
                  onClick={() => handleCopy(GYM_DATA.contact.primaryPhone, 'phone-btn')}
                  className="inline-flex items-center gap-1.5 text-lime-800 hover:text-lime-950 cursor-pointer font-semibold transition-colors"
                >
                  {copiedField === 'phone-btn' ? (
                    <Check className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                  ) : (
                    <Copy className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                  )}
                  <span>{copiedField === 'phone-btn' ? 'Number copied' : 'Copy number'}</span>
                </button>
              </div>
            </div>

            {/* Map Card */}
            {hasApiKey ? (
              <div className="mg-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                    <h2 className="text-sm font-semibold text-slate-900">
                      {placeInfo?.displayName || 'Muscle Garage Korba'}
                    </h2>
                  </div>
                  {placeInfo?.rating && (
                    <span className="text-xs font-mono font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full tabular-nums">
                      {placeInfo.rating.toFixed(1)} / 5 ({placeInfo.userRatingCount ?? GYM_DATA.stats.totalReviews})
                    </span>
                  )}
                </div>

                <div className="relative isolate w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-slate-200">
                  <GoogleMap
                    defaultCenter={mapCenter}
                    defaultZoom={16}
                    mapId="DEMO_MAP_ID"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <AdvancedMarker
                      position={mapCenter}
                      onClick={() => setInfoWindowOpen((prev) => !prev)}
                      title={placeInfo?.displayName || 'Muscle Garage Korba'}
                    >
                      <Pin background="#C6E600" borderColor="#14161A" glyphColor="#14161A" />
                    </AdvancedMarker>

                    {infoWindowOpen && (
                      <InfoWindow
                        position={mapCenter}
                        onCloseClick={() => setInfoWindowOpen(false)}
                      >
                        <div className="p-1 max-w-xs space-y-1 text-slate-900">
                          <p className="font-semibold text-xs">
                            {placeInfo?.displayName || 'Muscle Garage Korba'}
                          </p>
                          <p className="text-[11px] text-slate-600 leading-snug">
                            {placeInfo?.formattedAddress ||
                              'RC 112B, Krishna Nagar / RSS Nagar, Transport Nagar, Korba'}
                          </p>
                          <a
                            href={resolvedMapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-lime-800 underline"
                          >
                            Open directions
                          </a>
                        </div>
                      </InfoWindow>
                    )}
                  </GoogleMap>
                </div>
              </div>
            ) : (
              <div className="mg-card rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                    <h2 className="text-sm font-semibold text-slate-900">
                      Muscle Garage Korba ({GYM_DATA.contact.plusCode})
                    </h2>
                  </div>
                  <span className="text-xs font-mono font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full tabular-nums">
                    {GYM_DATA.stats.googleRating.toFixed(1)} / 5 ({GYM_DATA.stats.totalReviews})
                  </span>
                </div>

                <div className="relative isolate w-full h-72 sm:h-80 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                  <iframe
                    title="Muscle Garage Korba on Google Maps"
                    src={GYM_DATA.contact.googleMapsEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="w-full h-full border-0 block"
                  />
                </div>
              </div>
            )}

            {/* Address Card */}
            <div className="mg-card rounded-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-lime-100/80 border border-lime-300 flex items-center justify-center shrink-0">
                    <Building className="w-5 h-5 text-lime-800" strokeWidth={1.75} />
                  </div>
                  <div>
                    <span className="text-xs text-slate-500">Facility address</span>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">
                      {placeInfo?.displayName || 'Muscle Garage, Korba'}
                    </h2>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      placeInfo?.formattedAddress ||
                        `${GYM_DATA.contact.address.line1}, ${GYM_DATA.contact.address.landmark}, ${GYM_DATA.contact.address.locality}, Korba, Chhattisgarh ${GYM_DATA.pinCode}`,
                      'full-address'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-slate-200 text-xs font-medium transition-colors cursor-pointer shrink-0"
                >
                  {copiedField === 'full-address' ? (
                    <Check className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                  ) : (
                    <Copy className="w-4 h-4 text-slate-500" strokeWidth={1.75} />
                  )}
                  <span>{copiedField === 'full-address' ? 'Copied' : 'Copy address'}</span>
                </button>
              </div>

              <dl className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                <div className="flex items-start gap-3">
                  <dt className="text-slate-500 w-24 shrink-0">Plot / Unit</dt>
                  <dd className="font-mono text-slate-900 font-semibold">
                    {GYM_DATA.contact.address.line1}
                  </dd>
                </div>
                <div className="flex items-start gap-3">
                  <dt className="text-slate-500 w-24 shrink-0">Landmark</dt>
                  <dd className="text-slate-800">{GYM_DATA.contact.address.landmark}</dd>
                </div>
                <div className="flex items-start gap-3">
                  <dt className="text-slate-500 w-24 shrink-0">Area</dt>
                  <dd className="text-slate-600">{GYM_DATA.contact.address.locality}</dd>
                </div>
                <div className="flex items-start gap-3">
                  <dt className="text-slate-500 w-24 shrink-0">City &amp; PIN</dt>
                  <dd className="font-mono text-slate-900 tabular-nums">
                    Korba, Chhattisgarh · {GYM_DATA.pinCode}
                  </dd>
                </div>
              </dl>

              {placeInfo?.weekdayDescriptions && placeInfo.weekdayDescriptions.length > 0 && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <Clock className="w-4 h-4 text-amber-700" strokeWidth={1.75} />
                    <span>Google Maps hours</span>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-mono text-slate-700 tabular-nums">
                    {placeInfo.weekdayDescriptions.map((line, idx) => (
                      <li key={idx}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={resolvedMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#14161A] hover:bg-[#1F2329] text-[#D4F018] text-xs font-semibold transition-colors"
                >
                  <MapPin className="w-4 h-4" strokeWidth={1.75} />
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>

                <span className="text-xs text-slate-500">
                  Two-wheeler parking directly outside the gym
                </span>
              </div>
            </div>

            {/* Routes */}
            <div className="mg-card rounded-2xl p-6 space-y-4">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                <span>Directions from Korba landmarks</span>
              </h2>

              <div className="space-y-3">
                {routes.map((rt) => {
                  const Icon = rt.icon;
                  return (
                    <div
                      key={rt.from}
                      className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900 flex items-center gap-2">
                          <span className={`w-6 h-6 rounded-md border flex items-center justify-center ${rt.accent}`}>
                            <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </span>
                          From {rt.from}
                        </span>
                        <span className="text-xs font-mono text-slate-600 tabular-nums">
                          {rt.distance} · {rt.time}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">{rt.directions}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: WhatsApp Inquiry Form */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-lime-300/80 bg-gradient-to-br from-lime-50/75 via-[#FCFBF8] to-amber-50/65 p-6 sm:p-7 shadow-sm space-y-5">
              <div className="space-y-1.5">
                <span className="inline-block text-xs font-semibold text-lime-900 bg-lime-100 border border-lime-300 px-2.5 py-0.5 rounded-full">
                  Admissions &amp; Visits
                </span>
                <h2 className="font-display font-bold text-2xl text-slate-900">
                  Send a WhatsApp inquiry
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Fill in your goal and preferred shift to start a pre-formatted chat with the gym desk.
                </p>
              </div>

              <a
                ref={whatsappLinkRef}
                href={buildWhatsAppInquiryUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="sr-only"
                aria-hidden="true"
              >
                Open WhatsApp
              </a>

              <form onSubmit={handleInquirySubmit} className="space-y-4">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="inq-website">Leave blank</label>
                  <input
                    id="inq-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={inquirySpamGuard.honeypot}
                    onChange={(e) => inquirySpamGuard.setHoneypot(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Your name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={inquiryName}
                    onChange={(e) => setInquiryName(e.target.value)}
                    placeholder="Rahul Sharma"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Contact phone (optional)
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    value={inquiryPhone}
                    onChange={(e) => setInquiryPhone(e.target.value)}
                    placeholder="98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-lime-600"
                  />
                </div>

                <div>
                  <label htmlFor="inq-goal" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Primary goal
                  </label>
                  <select
                    id="inq-goal"
                    value={inquiryGoal}
                    onChange={(e) => setInquiryGoal(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-lime-600"
                  >
                    <option value="Muscle building & hypertrophy">Muscle building &amp; hypertrophy</option>
                    <option value="Fat loss & cardio conditioning">Fat loss &amp; cardio conditioning</option>
                    <option value="Powerlifting & compound lifts">Powerlifting &amp; compound lifts</option>
                    <option value="Beginner fitness onboarding">Beginner fitness onboarding</option>
                    <option value="Personal training inquiry">Personal training (1-on-1)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-shift" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preferred shift
                  </label>
                  <select
                    id="inq-shift"
                    value={inquiryShift}
                    onChange={(e) => setInquiryShift(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-lime-600"
                  >
                    <option value="Morning Shift (5:00 AM – 11:00 AM)">
                      Morning shift (5:00 AM – 11:00 AM)
                    </option>
                    <option value="Evening Shift (4:00 PM – 10:00 PM)">
                      Evening shift (4:00 PM – 10:00 PM)
                    </option>
                    <option value="Flexible / Both Shifts">Flexible / both shifts</option>
                  </select>
                </div>

                {inquirySpamGuard.spamError && (
                  <p role="alert" className="text-xs font-medium text-amber-900 bg-amber-100/90 border border-amber-300 rounded-lg px-3 py-2">
                    {inquirySpamGuard.spamError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 flex items-center justify-center gap-2 px-4 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-sm font-semibold transition-colors cursor-pointer shadow-sm"
                >
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                  <span>Open WhatsApp inquiry</span>
                </button>
              </form>

              {inquirySubmitted && (
                <div className="p-3.5 rounded-lg bg-lime-50 border border-lime-300 text-lime-950 text-xs flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-lime-700 shrink-0" strokeWidth={1.75} />
                    <span>Message ready for Muscle Garage Korba</span>
                  </div>
                  <a
                    href={buildWhatsAppInquiryUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold text-[#14161A] shrink-0"
                  >
                    Open chat
                  </a>
                </div>
              )}

              <div className="p-4 rounded-xl bg-[#FCFBF8]/90 border border-[#E5E1D8] text-xs text-slate-600 space-y-1">
                <p className="font-semibold text-slate-900">Walk-in floor tour</p>
                <p className="leading-relaxed">
                  Best windows for a quiet tour are{' '}
                  <strong className="font-mono text-slate-900">8:00–10:30 AM</strong> or{' '}
                  <strong className="font-mono text-slate-900">4:00–6:00 PM</strong> when floor trainers are less busy.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
