export interface PageMetaConfig {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}

export const PAGE_META: Record<string, PageMetaConfig> = {
  home: {
    title: 'Muscle Garage Korba — Strength & Conditioning Club',
    description:
      'Complete guide to Muscle Garage in Transport Nagar, Korba. Shift timings, 40+ kg free weights, AC strength floor, coaching team, memberships, and trial booking.',
    path: '/',
  },
  timings: {
    title: 'Gym Timings & Crowd Hours — Muscle Garage Korba',
    description:
      'Check live shift status, morning (5:00 AM–11:00 AM) and evening (4:00 PM–10:00 PM) hours, peak crowd windows, and Sunday maintenance schedule in Korba.',
    path: '/timings',
  },
  pricing: {
    title: 'Membership Fees & Plans — Muscle Garage Korba',
    description:
      'Compare 1-month, quarterly, 6-month, and annual Muscle Garage Korba membership plans, personal training add-ons, and walk-in desk pricing.',
    path: '/pricing',
  },
  trainers: {
    title: 'Personal Trainers & Floor Coaches — Muscle Garage Korba',
    description:
      'Meet certified strength, bodybuilding, women’s fitness, and beginner onboarding coaches at Muscle Garage Transport Nagar, Korba.',
    path: '/trainers',
  },
  'macro-calculator': {
    title: 'Protein, Calorie & Macro Calculator — Muscle Garage Korba',
    description:
      'Calculate daily calories, BMR/TDEE, BMI, and protein targets with metric or ft/in units and practical Indian veg and non-veg meal examples.',
    path: '/macro-calculator',
  },
  amenities: {
    title: 'Gym Equipment & Amenities — Muscle Garage Korba',
    description:
      'Explore 40+ kg hex dumbbells, Olympic barbells, selectorized machines, cable crossovers, treadmills, AC lifting floor, and EnterGYM attendance.',
    path: '/amenities',
  },
  gallery: {
    title: 'Facility & Equipment Gallery — Muscle Garage Korba',
    description:
      'Browse real gym floor photography, free weights, cable machines, cardio zone, and training areas inside Muscle Garage Korba.',
    path: '/gallery',
  },
  faqs: {
    title: 'Frequently Asked Questions — Muscle Garage Korba',
    description:
      'Answers on 1-day trial passes, gym shift rules, beginner trainer guidance, parking near Subhash Chowk, and membership freezes at Muscle Garage Korba.',
    path: '/faqs',
  },
  reviews: {
    title: 'Member Reviews & 4.7 Rating — Muscle Garage Korba',
    description:
      'Read verified Korba lifter reviews, rating breakdown (4.7/5 across 97+ ratings), category scores, and share your gym floor experience.',
    path: '/reviews',
  },
  contact: {
    title: 'Location, Directions & Contact — Muscle Garage Korba',
    description:
      'Directions to RC 112B, Krishna Nagar / RSS Nagar, Transport Nagar, Korba 495677. Call +91 88279 56889, open Google Maps, or send a WhatsApp inquiry.',
    path: '/contact',
  },
  privacy: {
    title: 'Privacy Policy — Muscle Garage Korba',
    description:
      'How Muscle Garage Korba handles local calculator data, browser preferences, WhatsApp inquiries, Google Maps embeds, and cookie consent.',
    path: '/privacy',
  },
  terms: {
    title: 'Terms & Gym Floor Guidelines — Muscle Garage Korba',
    description:
      'Facility access terms, shift schedules, safety conduct, EnterGYM check-in, and website usage terms for Muscle Garage Korba.',
    path: '/terms',
  },
  'not-found': {
    title: '404 Page Not Found — Muscle Garage Korba',
    description:
      'The requested page or section could not be found on the Muscle Garage Korba website.',
    path: '/404',
    noindex: true,
  },
};

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applyPageMeta(pageId: string): PageMetaConfig {
  const meta = PAGE_META[pageId] || PAGE_META['not-found'];
  if (typeof document === 'undefined') return meta;

  document.title = meta.title;
  upsertMeta('name', 'description', meta.description);
  upsertMeta('property', 'og:title', meta.title);
  upsertMeta('property', 'og:description', meta.description);
  upsertMeta('name', 'twitter:title', meta.title);
  upsertMeta('name', 'twitter:description', meta.description);
  upsertMeta('name', 'robots', meta.noindex ? 'noindex, nofollow' : 'index, follow');

  const siteBase = (
    (import.meta.env.VITE_SITE_URL || '').trim() ||
    (typeof window !== 'undefined' ? window.location.origin : 'https://musclegaragekorba.in')
  ).replace(/\/+$/, '');
  const canonicalUrl = `${siteBase}${meta.path}`;
  upsertMeta('property', 'og:url', canonicalUrl);

  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  return meta;
}
