import React, { useState } from 'react';
import { Award, Clock, MessageCircle } from 'lucide-react';
import { GYM_DATA, Trainer } from '../data/gymData';

const TRAINER_TAG_COLORS = [
  'bg-lime-100/75 text-lime-900 border-lime-300',
  'bg-amber-100/75 text-amber-900 border-amber-300',
  'bg-stone-100 text-stone-800 border-stone-300',
  'bg-lime-50 text-lime-900 border-lime-200',
];

export const TrainersSection: React.FC = () => {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('All');
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const specialties = [
    'All',
    'Powerlifting',
    'Bodybuilding',
    'Fat Loss',
    "Women's Fitness",
    'Beginners',
  ];

  const filteredTrainers = GYM_DATA.trainers.filter((trainer) => {
    if (selectedSpecialty === 'All') return true;
    if (trainer.goalTags && trainer.goalTags.includes(selectedSpecialty)) return true;
    if (selectedSpecialty === 'Powerlifting') return trainer.specialty.includes('Powerlifting');
    if (selectedSpecialty === 'Bodybuilding')
      return trainer.specialty.includes('Hypertrophy') || trainer.specialty.includes('Bodybuilding');
    if (selectedSpecialty === "Women's Fitness")
      return trainer.specialty.includes('Women') || trainer.specialty.includes('Female');
    if (selectedSpecialty === 'Beginners') return trainer.specialty.includes('Beginner');
    return false;
  });

  const getConsultUrl = (trainer: Trainer) => {
    const text = encodeURIComponent(
      `Hello Muscle Garage Korba, I would like to ask about training guidance with ${trainer.name} (${trainer.specialty}). Could you share shift availability and fees?`
    );
    return `https://wa.me/${GYM_DATA.contact.rawPhone}?text=${text}`;
  };

  return (
    <section id="trainers" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header & Filter */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold text-lime-800 bg-lime-100/90 border border-lime-300 px-2.5 py-0.5 rounded-full">
              Coaching Team
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
              Floor trainers
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl">
              Coaches on the floor for compound form checks, beginner onboarding, and personal training programs.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 self-start md:self-auto">
            {specialties.map((spec) => (
              <button
                key={spec}
                type="button"
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  selectedSpecialty === spec
                    ? 'bg-[#14161A] text-[#D4F018]'
                    : 'bg-stone-100 text-slate-700 hover:text-slate-900 hover:bg-stone-200'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>
        </div>

        {/* Trainers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredTrainers.map((trainer, tIdx) => {
            const initials = trainer.name
              .replace(/[^a-zA-Z\s]/g, '')
              .split(/\s+/)
              .slice(0, 2)
              .map((n) => n[0])
              .join('')
              .toUpperCase();
            const tagStyle = TRAINER_TAG_COLORS[tIdx % TRAINER_TAG_COLORS.length];

            return (
              <div
                key={trainer.id}
                className="mg-card rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center shrink-0 border border-slate-200">
                      {!imageErrors[trainer.id] && trainer.avatarUrl ? (
                        <img
                          src={trainer.avatarUrl}
                          alt={`${trainer.name} — ${trainer.role} at Muscle Garage Korba`}
                          width={64}
                          height={64}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setImageErrors((prev) => ({ ...prev, [trainer.id]: true }))
                          }
                          className="w-full h-full object-cover object-top"
                        />
                      ) : (
                        <span className="font-mono font-semibold text-lg text-slate-800">
                          {initials}
                        </span>
                      )}
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900 text-base">{trainer.name}</h2>
                      <p className="text-xs font-medium text-slate-600">{trainer.role}</p>
                      <div className="inline-flex items-center gap-1.5 text-xs font-mono text-amber-800 bg-amber-100/80 border border-amber-300 px-2 py-0.5 rounded-full mt-1.5 tabular-nums">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{trainer.experience}</span>
                      </div>
                    </div>
                  </div>

                  <div className={`p-3.5 rounded-xl border ${tagStyle}`}>
                    <span className="text-[11px] font-semibold uppercase tracking-wide block mb-0.5 opacity-80">
                      Focus area
                    </span>
                    <span className="text-xs font-semibold text-slate-900">{trainer.specialty}</span>
                  </div>

                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {trainer.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5 text-xs text-slate-700">
                    {trainer.certifications.map((cert, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-[11px] font-medium"
                      >
                        <Award className="w-3.5 h-3.5 text-amber-600" strokeWidth={1.75} />
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-mono text-slate-600 tabular-nums">
                    {trainer.shift}
                  </span>

                  <a
                    href={getConsultUrl(trainer)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#C6E600] hover:bg-[#D4F018] border border-[#A4BF00] text-[#14161A] text-xs font-semibold transition-colors shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
                    <span>Message coach</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Floor Coaching Note */}
        <div className="bg-gradient-to-r from-lime-50 via-[#FCFBF8] to-amber-50 rounded-2xl border border-lime-300 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <h2 className="font-display font-bold text-2xl text-slate-900">
              Floor form checks included with membership
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-2xl">
              Standard memberships include beginner machine orientation and compound lift posture checks during active morning and evening shifts.
            </p>
          </div>
          <a
            href={GYM_DATA.contact.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[#14161A] hover:bg-[#23272E] text-[#D4F018] text-xs font-semibold shrink-0 transition-colors"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={1.75} />
            <span>Book trial session</span>
          </a>
        </div>
      </div>
    </section>
  );
};
