import React from 'react';
import { Compass, Home, ArrowRight } from 'lucide-react';

interface NotFoundSectionProps {
  requestedRoute?: string;
  onNavigate: (tabId: string) => void;
}

export const NotFoundSection: React.FC<NotFoundSectionProps> = ({
  requestedRoute,
  onNavigate,
}) => {
  const quickLinks = [
    { id: 'timings', label: 'Shift Timings' },
    { id: 'pricing', label: 'Membership Fees' },
    { id: 'gallery', label: 'Gym Gallery' },
    { id: 'contact', label: 'Location & Directions' },
  ];

  return (
    <section id="not-found" className="bg-[#F7F6F2] text-slate-900 py-14 sm:py-20">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <div className="mg-card rounded-2xl p-8 sm:p-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#14161A] text-[#D4F018] font-mono text-xs font-bold tracking-wider">
            <Compass className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>ERROR 404</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-slate-900">
              Page not found
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              The route{' '}
              {requestedRoute ? (
                <code className="font-mono text-xs bg-stone-200/80 text-slate-900 px-2 py-0.5 rounded">
                  {requestedRoute}
                </code>
              ) : (
                'you requested'
              )}{' '}
              does not exist on Muscle Garage Korba. Use the links below to jump back to an active section.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-xs font-semibold cursor-pointer transition-colors"
            >
              <Home className="w-4 h-4" strokeWidth={1.75} />
              <span>Return to Overview</span>
            </button>
          </div>

          <div className="pt-5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-2">
            {quickLinks.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => onNavigate(link.id)}
                className="px-3 py-2 rounded-lg bg-stone-50 hover:bg-stone-100 border border-[#DFDBD0] text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
              >
                <span>{link.label}</span>
                <ArrowRight className="w-3 h-3 text-lime-800 shrink-0" strokeWidth={1.75} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
