import React from 'react';
import { Dumbbell, Activity, Flame, UserCheck, Wind, Music, Check } from 'lucide-react';
import { GYM_DATA } from '../data/gymData';

const AMENITY_STYLES: Record<string, { iconBg: string; badge: string }> = {
  weights: { iconBg: 'bg-[#14161A] text-[#D4F018]', badge: 'bg-lime-100/90 text-lime-800 border-lime-300' },
  machines: { iconBg: 'bg-[#C6E600] text-[#14161A]', badge: 'bg-lime-100/90 text-lime-800 border-lime-300' },
  cardio: { iconBg: 'bg-amber-500 text-[#14161A]', badge: 'bg-amber-100/80 text-amber-800 border-amber-300' },
  trainers: { iconBg: 'bg-[#14161A] text-amber-400', badge: 'bg-stone-200/80 text-stone-800 border-stone-300' },
  cooling: { iconBg: 'bg-lime-700 text-white', badge: 'bg-lime-100/90 text-lime-800 border-lime-300' },
  community: { iconBg: 'bg-amber-600 text-white', badge: 'bg-amber-100/80 text-amber-800 border-amber-300' },
};

export const AmenitiesSection: React.FC = () => {
  const iconMap: Record<string, React.ReactNode> = {
    Dumbbell: <Dumbbell className="w-4 h-4" strokeWidth={1.75} />,
    Activity: <Activity className="w-4 h-4" strokeWidth={1.75} />,
    Flame: <Flame className="w-4 h-4" strokeWidth={1.75} />,
    UserCheck: <UserCheck className="w-4 h-4" strokeWidth={1.75} />,
    Wind: <Wind className="w-4 h-4" strokeWidth={1.75} />,
    Music: <Music className="w-4 h-4" strokeWidth={1.75} />,
  };

  const equipmentList = [
    'Rubber-coated hex dumbbells up to 40+ kg',
    'Olympic 7 ft and 5 ft barbells',
    'Commercial multi-station cable crossover',
    'Smith machine with safety catches',
    '45-degree incline leg press',
    'Pec deck fly and rear delt station',
    'Lat pulldown and seated cable row tower',
    'Flat, incline, and decline benches',
    'Adjustable preacher curl bench',
    'Motorized commercial treadmills',
    'Elliptical cross trainers',
    'Spin bikes and battle ropes',
  ];

  return (
    <section id="amenities" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="pb-5 border-b border-slate-200 space-y-2">
          <span className="inline-block text-xs font-semibold text-lime-800 bg-lime-100/90 border border-lime-300 px-2.5 py-0.5 rounded-full">
            Gym Floor Hardware
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
            Amenities &amp; equipment
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-xl">
            Strength stations, free weights, cardio machines, and floor setup at our Transport Nagar facility.
          </p>
        </div>

        {/* 6 Equipment Cards with Verified Local Photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GYM_DATA.amenities.map((item) => {
            const icon = iconMap[item.iconName] || iconMap.Dumbbell;
            const style = AMENITY_STYLES[item.id] || AMENITY_STYLES.weights;
            return (
              <div
                key={item.id}
                className="mg-card group rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {item.imageUrl && (
                    <div className="aspect-[16/9] bg-slate-100 overflow-hidden border-b border-slate-200">
                      <img
                        src={item.imageUrl}
                        alt={`${item.title} — ${item.highlight} at Muscle Garage Korba`}
                        width={640}
                        height={360}
                        loading="lazy"
                        decoding="async"
                        className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                          item.id === 'trainers' ? 'object-top' : 'object-center'
                        }`}
                      />
                    </div>
                  )}

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${style.iconBg}`}>
                          {icon}
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${style.badge}`}>
                          {item.highlight}
                        </span>
                      </div>
                    </div>

                    <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
                    <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-6 py-3.5 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-lime-800 bg-stone-50/70">
                  <Check className="w-3.5 h-3.5 text-lime-700" strokeWidth={2} />
                  <span>Available on main floor</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Hardware Checklist */}
        <div className="mg-card rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Equipment checklist
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Primary strength and cardio stations maintained on the gym floor
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-amber-800 bg-amber-100/80 border border-amber-300 px-2.5 py-0.5 rounded-full tabular-nums">
              12 stations
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {equipmentList.map((eq, i) => (
              <div
                key={i}
                className="px-3.5 py-2.5 rounded-lg bg-stone-50 border border-[#DFDBD0] flex items-center gap-2.5 text-xs font-medium text-slate-800"
              >
                <span className="w-2 h-2 rounded-full bg-lime-600 shrink-0" />
                <span>{eq}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
