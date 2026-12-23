import React, { useState, useEffect, useRef } from 'react';
import {
  ExternalLink,
  ArrowRight,
  Check,
  Dumbbell,
  Wind,
  Lock,
  FlaskConical,
  Flame,
  Activity,
  Phone,
  User,
  MessageCircle,
  Sun,
  Moon,
} from 'lucide-react';
import { GYM_DATA, KorbaFloorPhoto } from '../data/gymData';
import { getKorbaGymStatus } from '../utils/timeHelper';
import { useGoogleMapsPlaces, PlaceAuthorAttribution } from '../context/GoogleMapsPlacesContext';
import { sanitizeTextInput, useFormSpamGuard } from '../utils/spamProtection';
import { trackEvent } from '../utils/analytics';

interface HeroOverviewProps {
  onNavigate?: (tabId: string) => void;
}

interface EquipmentSlide {
  id: string;
  title: string;
  category: string;
  highlight: string;
  description: string;
  imageUrl: string;
  sourceLabel?: string;
  attributions?: PlaceAuthorAttribution[];
  photoMapsUri?: string | null;
}

const HERO_ROW_TOP: KorbaFloorPhoto[] = GYM_DATA.korbaFloorPhotos.filter((p) => p.row === 'top');

const HERO_ROW_BOTTOM: KorbaFloorPhoto[] = GYM_DATA.korbaFloorPhotos.filter((p) => p.row === 'bottom');

const FALLBACK_EQUIPMENT_SLIDES: EquipmentSlide[] = GYM_DATA.facilityPhotos.map((photo) => ({
  id: photo.id,
  title: photo.title,
  category: photo.category,
  highlight: photo.highlight,
  description: photo.description,
  imageUrl: photo.imageUrl,
  sourceLabel: photo.sourceLabel,
  attributions: photo.attributionName
    ? [
        {
          displayName: photo.attributionName,
          uri: photo.attributionUrl || null,
          photoUri: null,
        },
      ]
    : undefined,
}));

interface FloorSpecItem {
  id: string;
  title: string;
  tag: string;
  badgeClass: string;
  iconBgClass: string;
  summary: string;
  details: string[];
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const FLOOR_SPECS: FloorSpecItem[] = [
  {
    id: 'ac',
    title: 'Air-conditioned lifting floor',
    tag: 'Climate control',
    badgeClass: 'bg-stone-200/80 text-stone-800 border-stone-300',
    iconBgClass: 'bg-[#14161A] text-[#D4F018]',
    summary:
      'Split AC units and cross-ventilation keeping the workout area comfortable through Korba summer months.',
    details: [
      '21–23 °C target floor temperature during open shifts',
      'Fresh-air exhaust ventilation across the lifting bay',
      'Direct cooling airflow over the cardio treadmill deck',
    ],
    icon: Wind,
  },
  {
    id: 'lockers',
    title: 'Lockers and changing bay',
    tag: 'Storage',
    badgeClass: 'bg-amber-100/80 text-amber-800 border-amber-300',
    iconBgClass: 'bg-amber-500 text-[#14161A]',
    summary:
      'Individual steel cubbies and changing rooms to store keys, helmets, gym bags, and phones safely.',
    details: [
      'Personal steel cubbies with padlock slots',
      'EnterGYM digital check-in at reception',
      'Two-wheeler parking directly outside the entrance',
    ],
    icon: Lock,
  },
  {
    id: 'deadlift',
    title: 'Deadlift platform and free weights',
    tag: 'Strength',
    badgeClass: 'bg-lime-100/90 text-lime-800 border-lime-300',
    iconBgClass: 'bg-[#C6E600] text-[#14161A]',
    summary:
      'High-density rubber flooring with 7 ft Olympic barbells, hex dumbbells up to 40+ kg, and bumper plates.',
    details: [
      '25 mm high-density rubber drop mats',
      '7 ft Olympic barbells and calibrated bumper plates',
      'Hex dumbbells from 2.5 kg up to 40+ kg pairs',
    ],
    icon: Dumbbell,
  },
  {
    id: 'supplements',
    title: 'Hydration and nutrition counter',
    tag: 'Nutrition',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    iconBgClass: 'bg-lime-700 text-white',
    summary:
      'Chilled RO drinking water and sealed supplement guidance available beside the reception desk.',
    details: [
      'Chilled RO water station on the floor',
      'Post-workout whey and electrolyte guidance',
      'Straightforward macro advice from floor trainers',
    ],
    icon: FlaskConical,
  },
  {
    id: 'cardio',
    title: 'Motorized cardio and HIIT deck',
    tag: 'Cardio',
    badgeClass: 'bg-amber-100/80 text-amber-800 border-amber-300',
    iconBgClass: 'bg-[#14161A] text-amber-400',
    summary:
      'Commercial motorized treadmills with incline settings alongside elliptical trainers, spin bikes, and battle ropes.',
    details: [
      'Cushioned treadmill belts for joint comfort',
      'Incline, pace, and heart-rate console readouts',
      'Conditioning turf for battle ropes and mobility work',
    ],
    icon: Flame,
  },
  {
    id: 'machines',
    title: 'Cable crossover and pin-loaded machines',
    tag: 'Machines',
    badgeClass: 'bg-lime-100/90 text-lime-800 border-lime-300',
    iconBgClass: 'bg-amber-600 text-white',
    summary:
      'Dual adjustable cable pulleys, Smith machine, 45-degree leg press, lat pulldown tower, and pec deck.',
    details: [
      'Nylon-coated steel cables with revolving attachments',
      'Linear-bearing 45-degree incline leg press',
      'Inspected and lubricated every Sunday',
    ],
    icon: Activity,
  },
];

const PHOTO_PILL_COLORS = [
  'bg-[#14161A]/90 text-[#D4F018] border-[#C6E600]/40',
  'bg-[#14161A]/90 text-amber-300 border-amber-400/40',
  'bg-[#14161A]/90 text-lime-300 border-lime-400/40',
  'bg-[#14161A]/90 text-stone-100 border-white/25',
];

const HeroSliderTrack: React.FC<{
  photos: KorbaFloorPhoto[];
  direction: 'left' | 'right';
}> = ({ photos, direction }) => (
  <div className="overflow-hidden w-full">
    <div className={direction === 'left' ? 'mg-hero-track-left' : 'mg-hero-track-right'}>
      {[0, 1].map((copyIdx) => (
        <div
          key={copyIdx}
          aria-hidden={copyIdx === 1}
          className="flex shrink-0 gap-3 pr-3"
        >
          {photos.map((photo, idx) => {
            const isHeroLcp = copyIdx === 0 && idx < 2;
            const isAboveFold = copyIdx === 0 && idx < 4;
            return (
              <div
                key={`${copyIdx}-${photo.id}`}
                className={`h-[260px] sm:h-[300px] lg:h-[336px] rounded-xl overflow-hidden border border-white/10 bg-slate-900 shrink-0 ${
                  photo.orientation === 'portrait'
                    ? 'w-[205px] sm:w-[230px] lg:w-[255px]'
                    : 'w-[320px] sm:w-[390px] lg:w-[460px]'
                }`}
              >
                <img
                  src={photo.imageUrl}
                  alt={copyIdx === 0 ? photo.alt : ''}
                  width={photo.orientation === 'portrait' ? 680 : 960}
                  height={photo.orientation === 'portrait' ? 907 : 540}
                  loading={isAboveFold ? 'eager' : 'lazy'}
                  fetchPriority={isHeroLcp ? 'high' : undefined}
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

export const HeroOverview: React.FC<HeroOverviewProps> = ({ onNavigate }) => {
  const { photos: googlePhotos, placeInfo } = useGoogleMapsPlaces();

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [trialName, setTrialName] = useState('');
  const [trialPhone, setTrialPhone] = useState('');
  const [trialShift, setTrialShift] = useState<'Morning (5–11 AM)' | 'Evening (4–10 PM)'>(
    'Evening (4–10 PM)'
  );
  const [passBooked, setPassBooked] = useState(false);
  const hiddenWaLinkRef = useRef<HTMLAnchorElement | null>(null);
  const trialSpamGuard = useFormSpamGuard('trial_pass', 30);

  const [status, setStatus] = useState(getKorbaGymStatus());
  const [activeSpecId, setActiveSpecId] = useState<string>('deadlift');
  const [quickWeightInput, setQuickWeightInput] = useState('72');
  const [quickHeightInput, setQuickHeightInput] = useState('174');

  const hasLivePhotos = googlePhotos.length > 0;
  const showingLiveMaps = hasLivePhotos;

  const slides: EquipmentSlide[] = showingLiveMaps
    ? googlePhotos.map((p, idx) => ({
        id: p.id,
        title: placeInfo?.displayName || 'Muscle Garage Korba',
        category: 'Google Maps photo',
        highlight: `Photo ${idx + 1} of ${googlePhotos.length}`,
        description:
          placeInfo?.formattedAddress ||
          'RC 112B, Krishna Nagar / RSS Nagar, in front of Kapileshwar Mahadev Nath Mandir, Korba',
        imageUrl: p.imageUrl,
        sourceLabel: 'Google Maps Places',
        attributions: p.attributions,
        photoMapsUri: p.googleMapsUri,
      }))
    : FALLBACK_EQUIPMENT_SLIDES;

  const activeSpec = FLOOR_SPECS.find((a) => a.id === activeSpecId) || FLOOR_SPECS[0];

  useEffect(() => {
    const timer = setInterval(() => {
      setStatus(getKorbaGymStatus());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const buildTrialWhatsAppUrl = () => {
    const cleanName = sanitizeTextInput(trialName, 80) || 'Visitor';
    const cleanPhone = sanitizeTextInput(trialPhone, 20) || 'Provided on WhatsApp';
    const message = `1-Day Trial Pass Request — Muscle Garage Korba\n\nName: ${cleanName}\nPhone: ${cleanPhone}\nPreferred shift: ${trialShift}\nAddress: RC 112B, Krishna Nagar / RSS Nagar, Near Subhash Chowk, Korba\n\nPlease confirm a trial workout slot.`;
    return `https://wa.me/${GYM_DATA.contact.rawPhone}?text=${encodeURIComponent(message)}`;
  };

  const handleTrialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = sanitizeTextInput(trialName, 80);
    const cleanPhone = sanitizeTextInput(trialPhone, 20);
    if (!cleanName || !cleanPhone) return;

    const check = trialSpamGuard.validate({
      texts: [cleanName],
      phone: cleanPhone,
      phoneRequired: true,
    });
    if (!check.ok) {
      if (check.silentDrop) {
        setPassBooked(true);
      }
      return;
    }

    trialSpamGuard.recordSuccess();
    setPassBooked(true);
    trackEvent('trial_submit', { shift: trialShift });
    if (hiddenWaLinkRef.current) {
      hiddenWaLinkRef.current.href = buildTrialWhatsAppUrl();
      hiddenWaLinkRef.current.click();
    }
  };

  const parsedWeight = Number(quickWeightInput);
  const quickWeightKg = Number.isFinite(parsedWeight)
    ? Math.min(180, Math.max(35, parsedWeight))
    : 72;
  const parsedHeight = Number(quickHeightInput);
  const quickHeightCm = Number.isFinite(parsedHeight)
    ? Math.min(220, Math.max(130, parsedHeight))
    : 174;
  const quickBmi = Number((quickWeightKg / Math.pow(quickHeightCm / 100, 2)).toFixed(1));
  const quickProteinTarget = Math.round(quickWeightKg * 1.9);

  return (
    <section id="home" className="bg-[#F7F6F2] text-slate-900">
      {/* FULL-WIDTH HERO WITH 13-PHOTO DUAL-TRACK MOTION SLIDER */}
      <div className="relative w-full min-h-[560px] sm:min-h-[640px] lg:min-h-[720px] bg-[#14161A] text-white overflow-hidden flex flex-col justify-center">
        {/* Continuous Motion Slider Tracks across all 13 Muscle Garage Korba Photos */}
        <div className="absolute inset-0 flex flex-col justify-center gap-3 py-3 pointer-events-none select-none overflow-hidden">
          <HeroSliderTrack photos={HERO_ROW_TOP} direction="left" />
          <HeroSliderTrack photos={HERO_ROW_BOTTOM} direction="right" />
        </div>

        {/* Left-to-right readability gradient keeping unboxed text crisp over the sliding HD photos */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#101216]/88 via-[#101216]/52 to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101216]/30 via-transparent to-[#101216]/15 pointer-events-none" />

        {/* Unboxed Wrapped Hero Copy Over Background Image */}
        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-14 sm:py-20">
          <div className="max-w-xl space-y-5">
            <div>
              <span className="inline-flex flex-wrap items-center gap-2 px-3 py-1 rounded-full bg-[#14161A]/65 backdrop-blur-xs border border-white/20 text-xs font-medium text-white">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    status.isOpen
                      ? 'bg-[#C6E600]'
                      : status.currentShift === 'break'
                      ? 'bg-amber-400'
                      : 'bg-stone-300'
                  }`}
                />
                <span>{status.statusLabel}</span>
                <span className="text-white/75 font-mono tabular-nums">· {status.istTimeString} IST</span>
              </span>
            </div>

            <div className="space-y-3.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
              <p className="text-xs font-mono font-medium uppercase tracking-wider text-amber-400 break-words">
                Transport Nagar · Krishna Nagar · Korba
              </p>

              <h1 className="font-display font-extrabold text-[32px] sm:text-[44px] lg:text-[52px] leading-[1.08] tracking-tight text-white text-balance">
                Strength &amp; Conditioning in{' '}
                <span className="text-[#D4F018]">Korba</span>
              </h1>

              <p className="text-sm sm:text-base text-slate-100 leading-relaxed text-pretty">
                RC 112B, Krishna Nagar, opposite Kapileshwar Mahadev Nath Mandir near Subhash Chowk. Commercial free weights up to 40+ kg, Olympic racks, air-conditioned floor, and EnterGYM attendance.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1 (OFF-WHITE BACKGROUND): SHIFT TIMETABLE & FLOOR COACHES */}
      <div className="bg-[#F7F6F2] py-8 lg:py-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="inline-block text-xs font-semibold text-lime-800 bg-lime-100/90 border border-lime-300 px-2.5 py-0.5 rounded-full mb-2">
                Daily Schedule
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900">
                Shift timetable &amp; floor coaches
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {status.dayName} schedule · {status.nextEventText}
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('timings')}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-800 hover:text-[#14161A] cursor-pointer self-start sm:self-auto"
              >
                <span>Weekly timetable</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 mg-card rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    className={`rounded-xl p-5 border ${
                      status.currentShift === 'morning'
                        ? 'bg-amber-50/90 border-amber-300'
                        : 'bg-amber-50/45 border-amber-200/80'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center">
                          <Sun className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                        Morning shift
                      </span>
                      <span className="text-xs font-mono font-medium text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                        Mon–Sat
                      </span>
                    </div>
                    <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                      05:00 AM – 11:00 AM
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      Quietest before 6:15 AM and after 9:30 AM. Peak hours 6:30–8:30 AM.
                    </p>
                  </div>

                  <div
                    className={`rounded-xl p-5 border ${
                      status.currentShift === 'evening'
                        ? 'bg-lime-100/75 border-lime-400'
                        : 'bg-lime-50/60 border-lime-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span className="w-7 h-7 rounded-lg bg-[#14161A] text-[#D4F018] flex items-center justify-center">
                          <Moon className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                        Evening shift
                      </span>
                      <span className="text-xs font-mono font-medium text-lime-800 bg-lime-100 px-2 py-0.5 rounded">
                        Mon–Sat
                      </span>
                    </div>
                    <p className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                      04:00 PM – 10:00 PM
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      Quietest 4:00–5:30 PM and after 9:00 PM. Peak hours 6:30–8:45 PM.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-stone-100 border border-[#DFDBD0] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono tabular-nums">
                  <span className="text-slate-600">
                    Midday break: <strong className="text-slate-900">11:00 AM – 4:00 PM</strong>
                  </span>
                  <span className="text-slate-600">
                    Sunday: <strong className="text-amber-800">Closed for maintenance</strong>
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                <span>EnterGYM digital check-in available at the reception counter.</span>
                {onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate('pricing')}
                    className="font-semibold text-lime-800 hover:text-[#14161A] underline underline-offset-4 cursor-pointer"
                  >
                    See membership fees
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 mg-card rounded-2xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-2 pb-4 border-b border-slate-200">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-lime-800 bg-lime-100/90 border border-lime-300 px-2 py-0.5 rounded-full">
                    {placeInfo?.businessStatus === 'OPERATIONAL'
                      ? 'Verified on Google Maps'
                      : 'Transport Nagar · Korba'}
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-800 tabular-nums">
                    {placeInfo?.nationalPhoneNumber || GYM_DATA.contact.primaryPhone}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {placeInfo?.displayName || 'Muscle Garage'}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {placeInfo?.formattedAddress ||
                    `${GYM_DATA.contact.address.line1}, ${GYM_DATA.contact.address.landmark}, Transport Nagar, Korba 495677`}
                </p>
              </div>

              <div className="space-y-2.5 flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">Floor coaching team</span>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('trainers')}
                      className="text-xs font-semibold text-lime-800 hover:text-[#14161A] cursor-pointer"
                    >
                      All {GYM_DATA.trainers.length} trainers
                    </button>
                  )}
                </div>

                <div className="divide-y divide-slate-200 border border-[#DFDBD0] rounded-xl bg-stone-50/70 overflow-hidden">
                  {GYM_DATA.trainers.map((tr) => (
                    <div
                      key={tr.id}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={tr.avatarUrl}
                          alt={`${tr.name}, ${tr.role} at Muscle Garage Korba`}
                          width={36}
                          height={36}
                          loading="lazy"
                          decoding="async"
                          className="w-9 h-9 rounded-lg object-cover object-top shrink-0 bg-slate-200"
                        />
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-slate-900 truncate">{tr.name}</p>
                          <p className="text-xs text-slate-600 truncate">
                            {tr.goalTags?.join(' · ') || tr.role}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-medium text-amber-800 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded shrink-0 tabular-nums">
                        {tr.experience.split(' ')[0]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2 (WARM STONE BAND): INSIDE THE GYM & COLORFUL FLOOR SPECIFICATIONS */}
      <div className="bg-[#EAE7DD]/85 border-t border-[#DEDAD0] py-8 lg:py-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-block text-xs font-semibold text-amber-800 bg-amber-100/85 border border-amber-300 px-2.5 py-0.5 rounded-full mb-2">
                  Equipment &amp; Zones
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900">
                  {hasLivePhotos ? 'Photos from Google Maps' : 'Inside the gym floor'}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Free weights, selectorized machines, power cages, and conditioning equipment.
                </p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('gallery')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-800 hover:text-[#14161A] cursor-pointer self-start sm:self-auto"
                >
                  <span>Full facility gallery</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {slides.slice(0, 4).map((slide, idx) => (
                <div
                  key={`grid-${slide.id}`}
                  className="mg-card group rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                    {!failedImages[`grid-${slide.id}`] ? (
                      <img
                        src={slide.imageUrl}
                        alt={`${slide.title} (${slide.category}) at Muscle Garage Korba`}
                        width={400}
                        height={300}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(`grid-${slide.id}`)}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                        Photo unavailable
                      </div>
                    )}
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border backdrop-blur-xs ${
                        PHOTO_PILL_COLORS[idx % PHOTO_PILL_COLORS.length]
                      }`}
                    >
                      {slide.category}
                    </span>
                  </div>
                  <div className="p-4 space-y-1 border-t border-slate-100">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {showingLiveMaps ? `Facility photo ${idx + 1}` : slide.title}
                    </p>
                    <p className="text-xs text-slate-500 font-mono truncate">
                      {slide.attributions && slide.attributions.length > 0 ? (
                        <>
                          Photo:{' '}
                          {slide.attributions[0].uri ? (
                            <a
                              href={slide.attributions[0].uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline hover:text-slate-900"
                            >
                              {slide.attributions[0].displayName}
                            </a>
                          ) : (
                            slide.attributions[0].displayName
                          )}
                        </>
                      ) : (
                        slide.highlight
                      )}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="inline-block text-xs font-semibold text-stone-800 bg-stone-200/80 border border-stone-300 px-2.5 py-0.5 rounded-full mb-2">
                  Facility Setup
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900">
                  Floor specifications
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Inspect each zone to see available racks, machines, and climate setup.
                </p>
              </div>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('amenities')}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-lime-800 hover:text-[#14161A] cursor-pointer self-start sm:self-auto"
                >
                  <span>Full equipment list</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 mg-card rounded-2xl p-2 divide-y divide-slate-100">
                {FLOOR_SPECS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeSpecId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSpecId(item.id)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl flex items-center justify-between gap-3 transition-colors duration-150 cursor-pointer ${
                        isActive ? 'bg-slate-100 text-slate-900' : 'hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isActive ? item.iconBgClass : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          <Icon className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                        <span className={`text-sm truncate ${isActive ? 'font-semibold text-slate-900' : 'text-slate-800'}`}>
                          {item.title}
                        </span>
                      </span>
                      <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border shrink-0 ${item.badgeClass}`}>
                        {item.tag}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-7 mg-card rounded-2xl p-6 sm:p-8 space-y-5">
                <div className="flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${activeSpec.iconBgClass}`}>
                    <activeSpec.icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="space-y-1.5">
                    <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${activeSpec.badgeClass}`}>
                      {activeSpec.tag}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">{activeSpec.title}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{activeSpec.summary}</p>
                  </div>
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-slate-200">
                  {activeSpec.details.map((detail) => (
                    <li
                      key={detail}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-800"
                    >
                      <span className="w-5 h-5 rounded-full bg-lime-100 text-lime-800 flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" strokeWidth={2} />
                      </span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3 (OFF-WHITE BACKGROUND): MEMBER TOOLS & 1-DAY TRIAL PASS */}
      <div id="trial-pass" className="bg-[#F7F6F2] border-t border-[#E2DFD7] py-8 lg:py-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <span className="inline-block text-xs font-semibold text-amber-800 bg-amber-100/85 border border-amber-300 px-2.5 py-0.5 rounded-full mb-2">
                  Training Tools
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900">
                  Member training tools
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Quick daily protein, BMI targets, and Google Maps access.
                </p>
              </div>

              <div className="mg-card rounded-2xl divide-y divide-slate-200 overflow-hidden">
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Quick protein &amp; BMI check</p>
                      <p className="text-xs text-slate-600">Estimate daily protein at 1.9 g/kg</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate && onNavigate('macro-calculator')}
                      className="px-3.5 py-1.5 rounded-lg bg-lime-100 hover:bg-lime-200 border border-lime-300 text-xs font-semibold text-lime-900 cursor-pointer shrink-0 transition-colors"
                    >
                      Full calculator
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    <div>
                      <label htmlFor="quick-wt" className="block text-[11px] font-medium text-slate-600 mb-1">
                        Weight (kg)
                      </label>
                      <input
                        id="quick-wt"
                        type="number"
                        min={35}
                        max={180}
                        value={quickWeightInput}
                        onChange={(e) => setQuickWeightInput(e.target.value)}
                        onBlur={() => setQuickWeightInput(String(Math.round(quickWeightKg)))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-[#FCFBF8] text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-lime-600"
                      />
                    </div>
                    <div>
                      <label htmlFor="quick-ht" className="block text-[11px] font-medium text-slate-600 mb-1">
                        Height (cm)
                      </label>
                      <input
                        id="quick-ht"
                        type="number"
                        min={130}
                        max={220}
                        value={quickHeightInput}
                        onChange={(e) => setQuickHeightInput(e.target.value)}
                        onBlur={() => setQuickHeightInput(String(Math.round(quickHeightCm)))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-[#FCFBF8] text-sm font-mono font-semibold text-slate-900 tabular-nums focus:outline-none focus:border-lime-600"
                      />
                    </div>
                    <div className="px-2.5 py-1.5 rounded-lg bg-lime-100/80 border border-lime-300 flex flex-col justify-center">
                      <span className="text-[11px] text-lime-900">Protein</span>
                      <span className="font-mono text-sm font-bold text-lime-900 tabular-nums">
                        {quickProteinTarget} g/day
                      </span>
                    </div>
                    <div className="px-2.5 py-1.5 rounded-lg bg-amber-100/75 border border-amber-300 flex flex-col justify-center">
                      <span className="text-[11px] text-amber-900">BMI</span>
                      <span className="font-mono text-sm font-bold text-amber-900 tabular-nums">
                        {quickBmi}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-5 flex items-center justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900">Google Maps listing</p>
                    <p className="text-xs text-slate-600">
                      {GYM_DATA.contact.googlePhotosCount} photos · Plus Code {GYM_DATA.contact.plusCode}
                    </p>
                  </div>
                  <a
                    href={placeInfo?.googleMapsUri || GYM_DATA.contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14161A] bg-[#EAE7DD] hover:bg-lime-100 border border-[#D4CFC2] px-3 py-1.5 rounded-lg shrink-0 transition-colors"
                  >
                    <span>Open Maps</span>
                    <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </a>
                </div>
              </div>
            </div>

            {/* Right 7 Cols: 1-Day Trial Pass Card */}
            <div className="lg:col-span-7 rounded-2xl border border-lime-300 bg-gradient-to-br from-lime-50/75 via-[#FCFBF8] to-amber-50/65 p-5 sm:p-6 shadow-sm space-y-4">
              <div className="space-y-2">
                <span className="inline-block text-xs font-semibold text-lime-900 bg-lime-200/80 border border-lime-300 px-2.5 py-0.5 rounded-full">
                  Complimentary Visitor Pass
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl tracking-tight text-slate-900">
                  Book a 1-day free trial session
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                  Try the weights floor, cardio deck, and trainer guidance at RC 112B Transport Nagar before choosing a package. Your request opens directly in WhatsApp with the desk.
                </p>
              </div>

              <form onSubmit={handleTrialSubmit} className="space-y-4">
                {/* Bot honeypot trap — kept visually hidden off-screen */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="trial-company">Leave blank</label>
                  <input
                    id="trial-company"
                    name="company"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={trialSpamGuard.honeypot}
                    onChange={(e) => trialSpamGuard.setHoneypot(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="trial-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
                      <input
                        id="trial-name"
                        type="text"
                        required
                        value={trialName}
                        onChange={(e) => setTrialName(e.target.value)}
                        placeholder="Rohit Kumar"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-lime-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="trial-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Mobile or WhatsApp number
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" strokeWidth={1.75} />
                      <input
                        id="trial-phone"
                        type="tel"
                        required
                        value={trialPhone}
                        onChange={(e) => setTrialPhone(e.target.value)}
                        placeholder="98765 43210"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[#FCFBF8] border border-slate-300 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-lime-600"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs font-semibold text-slate-700">Preferred shift</span>
                  <div className="flex items-center gap-2">
                    {(['Morning (5–11 AM)', 'Evening (4–10 PM)'] as const).map((shiftOption) => (
                      <button
                        key={shiftOption}
                        type="button"
                        onClick={() => setTrialShift(shiftOption)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                          trialShift === shiftOption
                            ? 'bg-[#14161A] text-[#D4F018]'
                            : 'bg-[#FCFBF8] border border-slate-300 text-slate-700 hover:border-slate-400'
                        }`}
                      >
                        {shiftOption}
                      </button>
                    ))}
                  </div>
                </div>

                {trialSpamGuard.spamError && (
                  <p role="alert" className="text-xs font-medium text-amber-900 bg-amber-100/90 border border-amber-300 rounded-lg px-3 py-2">
                    {trialSpamGuard.spamError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full h-11 px-5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                  <span>Send trial request on WhatsApp</span>
                </button>

                <a
                  ref={hiddenWaLinkRef}
                  href={buildTrialWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden"
                >
                  Launch WhatsApp
                </a>

                {passBooked && (
                  <div className="p-3.5 rounded-lg bg-lime-100/80 border border-lime-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-lime-950">
                      <Check className="w-4 h-4 shrink-0 text-lime-700" strokeWidth={1.75} />
                      <span>
                        Trial pass prepared for <strong>{trialName}</strong> ({trialShift})
                      </span>
                    </div>
                    <a
                      href={buildTrialWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-lime-900 underline shrink-0"
                    >
                      Open WhatsApp
                    </a>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
