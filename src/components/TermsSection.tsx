import React from 'react';
import { FileText, ArrowRight } from 'lucide-react';
import { GYM_DATA } from '../data/gymData';

interface TermsSectionProps {
  onNavigate?: (tabId: string) => void;
}

export const TermsSection: React.FC<TermsSectionProps> = ({ onNavigate }) => {
  return (
    <section id="terms" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[980px] mx-auto px-4 sm:px-6 space-y-6">
        <div className="pb-5 border-b border-slate-200 space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-100/90 border border-amber-300 px-2.5 py-0.5 rounded-full">
            <FileText className="w-3.5 h-3.5 text-amber-800" strokeWidth={1.75} />
            Membership &amp; Site Terms
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-slate-900">
            Terms &amp; Conditions
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-mono">
            Effective: December 23, 2026 · Muscle Garage, Korba, Chhattisgarh ({GYM_DATA.pinCode})
          </p>
        </div>

        <div className="mg-card rounded-2xl p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">1. Facility hours &amp; check-in</h2>
            <p>
              Muscle Garage operates Monday through Saturday across two daily sessions: Morning (<span className="font-mono text-slate-900">5:00 AM – 11:00 AM</span>) and Evening (<span className="font-mono text-slate-900">4:00 PM – 10:00 PM</span>), with Sundays reserved for floor maintenance and equipment servicing. Active members check in via EnterGYM at reception.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">2. Membership fees &amp; estimates</h2>
            <p>
              Plan fees shown on this site are reference estimates for monthly, quarterly, 6-month, and annual memberships. Final enrollment pricing, personal training charges, and seasonal offers are confirmed directly at the front desk at {GYM_DATA.contact.address.line1}, Korba.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">3. Floor etiquette &amp; training safety</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Carry clean indoor athletic footwear, a workout towel, and re-rack dumbbells and bumper plates after each set.</li>
              <li>Request a floor coach spotter before attempting heavy compound lifts (squat, bench press, deadlift).</li>
              <li>Visitors under 18 require parent/guardian consent before training with free weights.</li>
            </ul>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">4. Health &amp; nutrition calculator disclaimer</h2>
            <p>
              The Calorie &amp; Macro Calculator uses general predictive equations (Mifflin-St Jeor) for educational fitness planning and is not a substitute for personalized medical advice. Consult a qualified physician before beginning strenuous resistance exercise if you have existing health conditions.
            </p>
          </div>

          <div className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">5. Governing law</h2>
            <p>
              These terms are governed by the laws of India, with disputes subject to local jurisdiction in Korba, Chhattisgarh.
            </p>
          </div>

          {onNavigate && (
            <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate('privacy')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-lime-800 hover:text-[#14161A] cursor-pointer"
              >
                <span>View Privacy Policy</span>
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
