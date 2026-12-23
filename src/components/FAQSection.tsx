import React, { useState } from 'react';
import { ChevronDown, MessageCircle, Phone } from 'lucide-react';
import { GYM_DATA } from '../data/gymData';

export const FAQSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faqs" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="pb-5 border-b border-slate-200 space-y-2">
          <span className="inline-block text-xs font-semibold text-amber-800 bg-amber-100/85 border border-amber-300 px-2.5 py-0.5 rounded-full">
            Common Questions
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
            Frequently asked questions
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Details about joining, shift timings, EnterGYM check-in, location, and fees at Muscle Garage Korba.
          </p>
        </div>

        {/* Accordion */}
        <div className="mg-card rounded-2xl divide-y divide-slate-200 overflow-hidden">
          {GYM_DATA.faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggle(idx)}
                  className="w-full py-4 px-5 sm:px-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-stone-50 transition-colors"
                >
                  <span
                    className={`font-semibold text-sm transition-colors ${
                      isOpen ? 'text-lime-800' : 'text-slate-900'
                    }`}
                  >
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-lime-700' : 'text-slate-400'
                    }`}
                    strokeWidth={1.75}
                  />
                </button>

                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 sm:px-6 pb-4 pt-1 text-sm text-slate-600 leading-relaxed">
                      <p>{faq.a}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Contact Banner */}
        <div className="bg-gradient-to-r from-lime-50 via-[#FCFBF8] to-amber-50 rounded-2xl border border-lime-300 p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-2xl text-slate-900">
              Have another question?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Call or message the desk at {GYM_DATA.contact.address.line1} about student discounts, trial workouts, or coaching slots.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={`tel:${GYM_DATA.contact.rawPhone}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] font-semibold text-xs transition-colors"
            >
              <Phone className="w-4 h-4" strokeWidth={1.75} />
              <span>Call desk</span>
            </a>

            <a
              href={GYM_DATA.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#14161A] hover:bg-[#23272E] text-[#D4F018] font-semibold text-xs transition-colors"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
