import React, { useState } from 'react';
import { Check, MessageCircle, ArrowRight } from 'lucide-react';
import { GYM_DATA, MembershipPlan } from '../data/gymData';

const PLAN_ACCENTS: Record<string, { badge: string; border: string; check: string }> = {
  monthly: {
    badge: 'bg-stone-200/80 text-stone-800 border-stone-300',
    border: 'border-stone-500 ring-2 ring-stone-500/15',
    check: 'text-stone-700',
  },
  quarterly: {
    badge: 'bg-lime-100/90 text-lime-800 border-lime-300',
    border: 'border-lime-600 ring-2 ring-lime-500/20',
    check: 'text-lime-700',
  },
  'half-yearly': {
    badge: 'bg-amber-100/85 text-amber-800 border-amber-300',
    border: 'border-amber-500 ring-2 ring-amber-500/20',
    check: 'text-amber-700',
  },
  annual: {
    badge: 'bg-[#14161A] text-[#D4F018] border-[#2C3038]',
    border: 'border-[#14161A] ring-2 ring-[#C6E600]/40',
    check: 'text-lime-800',
  },
};

export const MembershipEstimator: React.FC = () => {
  const [selectedPlanId, setSelectedPlanId] = useState<string>('quarterly');
  const [includePT, setIncludePT] = useState<boolean>(false);

  const selectedPlan = GYM_DATA.plans.find((p) => p.id === selectedPlanId) || GYM_DATA.plans[1];

  const buildPlanWhatsAppUrl = (plan: MembershipPlan) => {
    const text = encodeURIComponent(
      `Hi Muscle Garage Korba, I am interested in the ${plan.name} (${plan.duration}) membership plan${
        includePT ? ' with 1-on-1 personal training' : ''
      }. Could you please confirm the current fees and any seasonal offers?`
    );
    return `https://wa.me/${GYM_DATA.contact.rawPhone}?text=${text}`;
  };

  return (
    <section id="pricing" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header & PT Toggle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold text-lime-800 bg-lime-100/90 border border-lime-300 px-2.5 py-0.5 rounded-full">
              Membership Rates
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
              Membership plans
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl">
              Estimated membership rates for Muscle Garage Korba. Select a plan to review what is included or message the desk on WhatsApp.
            </p>
          </div>

          <div className="mg-card rounded-xl px-4 py-3 flex items-center gap-3 shrink-0">
            <span id="pt-switch-label" className="text-xs font-semibold text-slate-800">
              Include 1-on-1 personal trainer
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={includePT}
              aria-labelledby="pt-switch-label"
              onClick={() => setIncludePT(!includePT)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                includePT ? 'bg-[#14161A]' : 'bg-stone-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full shadow-xs transition-transform duration-150 ${
                  includePT ? 'translate-x-6 bg-[#C6E600]' : 'translate-x-1 bg-white'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Membership Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {GYM_DATA.plans.map((plan) => {
            const isSelected = selectedPlanId === plan.id;
            const accent = PLAN_ACCENTS[plan.id] || PLAN_ACCENTS.quarterly;

            return (
              <div
                key={plan.id}
                className={`rounded-2xl p-6 transition-colors flex flex-col justify-between bg-[#FCFBF8] border ${
                  isSelected
                    ? accent.border
                    : 'border-[#E5E1D8] hover:border-[#CFC9BC] shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full border ${accent.badge}`}>
                      {plan.duration}
                    </span>
                    {plan.popular && (
                      <span className="text-[11px] font-semibold text-[#14161A] bg-[#C6E600] px-2 py-0.5 rounded-full">
                        Popular
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedPlanId(plan.id)}
                    className="text-left w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 rounded-md"
                  >
                    <h2 className="text-lg font-bold text-slate-900 mb-2">{plan.name}</h2>

                    <div className="mb-4">
                      <div className="font-mono font-bold text-2xl sm:text-3xl tracking-tight text-slate-900 tabular-nums">
                        {plan.estimatedPrice}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">Morning and evening access</p>
                    </div>
                  </button>

                  {includePT && (
                    <div className="mb-4 px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
                      + 1-on-1 personal training guidance
                    </div>
                  )}

                  <ul className="space-y-2.5 mb-6">
                    {plan.features.map((feat, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                        <Check className={`w-4 h-4 shrink-0 ${accent.check}`} strokeWidth={2} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <a
                    href={buildPlanWhatsAppUrl(plan)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full h-10 px-3 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-2 ${
                      isSelected
                        ? 'bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A]'
                        : 'bg-[#14161A] hover:bg-[#23272E] text-white'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                    <span>Inquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Selected Option Summary */}
        <div className="bg-gradient-to-r from-lime-50 via-[#FCFBF8] to-amber-50 rounded-2xl border border-lime-300 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-sm text-slate-900">
              <span className="text-slate-600">Selected plan:</span>
              <strong className="font-bold">
                {selectedPlan.name} ({selectedPlan.duration})
              </strong>
              <span>·</span>
              <span className="font-mono tabular-nums font-bold text-lime-800">
                {selectedPlan.estimatedPrice}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Exact admission fees, student concessions, and multi-month discounts are confirmed at the EnterGYM reception desk.
            </p>
          </div>

          <a
            href={buildPlanWhatsAppUrl(selectedPlan)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] font-semibold text-sm transition-colors shrink-0"
          >
            <span>Confirm via WhatsApp</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </a>
        </div>
      </div>
    </section>
  );
};
