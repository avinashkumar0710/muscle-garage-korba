import React, { useState, useEffect } from 'react';
import { Sun, Moon, Calendar, AlertCircle, Clock, Check } from 'lucide-react';
import { GYM_DATA } from '../data/gymData';
import { getKorbaGymStatus } from '../utils/timeHelper';
import { useGoogleMapsPlaces } from '../context/GoogleMapsPlacesContext';

export const TimingsSection: React.FC = () => {
  const { placeInfo } = useGoogleMapsPlaces();
  const [status, setStatus] = useState(getKorbaGymStatus());
  const [selectedDay, setSelectedDay] = useState<string>(status.dayName);

  useEffect(() => {
    const timer = setInterval(() => setStatus(getKorbaGymStatus()), 30000);
    return () => clearInterval(timer);
  }, []);

  const hourlyGuide = [
    { time: '05:00 AM', level: 'Quiet', note: 'Open squat racks and benches with minimal wait' },
    { time: '06:00 AM', level: 'Moderate', note: 'Early morning lifters arriving' },
    { time: '07:00 AM', level: 'Busy', note: 'Peak morning shift hour' },
    { time: '08:00 AM', level: 'Moderate', note: 'Steady flow across free weights and cardio' },
    { time: '09:30 AM', level: 'Quiet', note: 'Calm floor pace and extra trainer availability' },
    { time: '10:30 AM', level: 'Quiet', note: 'Final morning sets before midday break' },
    { time: '11:00 AM – 4:00 PM', level: 'Closed', note: 'Floor cleaning and equipment upkeep' },
    { time: '04:00 PM', level: 'Moderate', note: 'Evening doors open' },
    { time: '05:30 PM', level: 'Moderate', note: 'Students and after-work training' },
    { time: '07:00 PM', level: 'Busy', note: 'Peak evening crowd across racks and cables' },
    { time: '08:30 PM', level: 'Moderate', note: 'Crowd begins easing for compound lifts' },
    { time: '09:30 PM', level: 'Quiet', note: 'Unhindered machines before 10:00 PM close' },
  ];

  return (
    <section id="timings" className="bg-[#F7F6F2] text-slate-900 py-8 sm:py-10">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-2">
            <span className="inline-block text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
              IST Schedule
            </span>
            <h1 className="font-display font-bold text-3xl sm:text-5xl tracking-tight text-slate-900">
              Timings &amp; shift guide
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl">
              Muscle Garage operates Monday through Saturday in two six-hour shifts, with a midday maintenance break and Sunday rest day.
            </p>
          </div>

          <div className="mg-card rounded-xl px-4 py-3 flex items-center gap-3 shrink-0">
            <span
              className={`inline-flex rounded-full h-2.5 w-2.5 ${
                status.isOpen
                  ? 'bg-[#65A30D]'
                  : status.currentShift === 'break'
                  ? 'bg-amber-500'
                  : 'bg-slate-400'
              }`}
            />
            <div>
              <p className="text-xs text-slate-500">
                {status.dayName} · {status.istTimeString} IST
              </p>
              <p className="text-sm font-semibold text-slate-900 tabular-nums">{status.statusLabel}</p>
            </div>
          </div>
        </div>

        {placeInfo?.weekdayDescriptions && placeInfo.weekdayDescriptions.length > 0 && (
          <div className="mg-card rounded-2xl p-6 space-y-3">
            <h2 className="text-sm font-semibold text-slate-700">Google Maps listing hours</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs font-mono text-slate-800 tabular-nums">
              {placeInfo.weekdayDescriptions.map((desc, idx) => (
                <div
                  key={idx}
                  className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200"
                >
                  {desc}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Morning & Evening Shift Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div
            className={`rounded-2xl p-6 sm:p-7 border flex flex-col justify-between ${
              status.currentShift === 'morning'
                ? 'bg-amber-50/80 border-amber-300 shadow-sm'
                : 'bg-amber-50/40 border-amber-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900">
                  <span className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center">
                    <Sun className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  Morning shift
                </span>
                <span className="text-xs font-mono font-semibold text-amber-800 bg-amber-100 px-2.5 py-0.5 rounded-full">
                  Mon–Sat
                </span>
              </div>

              <div className="mb-4">
                <div className="font-mono font-bold text-3xl sm:text-4xl tracking-tight text-slate-900 tabular-nums">
                  05:00 AM – 11:00 AM
                </div>
                <div className="text-xs text-slate-600 mt-1">6 hours continuous floor access</div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed mb-6">
                {GYM_DATA.timings.shifts[0].bestFor}.
              </p>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-amber-200 text-xs font-mono tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600">Peak window</span>
                <span className="text-amber-800 font-semibold">{GYM_DATA.timings.shifts[0].peakHour}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600">Quietest slots</span>
                <span className="text-slate-900 font-medium text-right">{GYM_DATA.timings.shifts[0].quietHour}</span>
              </div>
            </div>
          </div>

          <div
            className={`rounded-2xl p-6 sm:p-7 border flex flex-col justify-between ${
              status.currentShift === 'evening'
                ? 'bg-lime-100/75 border-lime-400 shadow-sm'
                : 'bg-lime-50/55 border-lime-200'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-900">
                  <span className="w-8 h-8 rounded-lg bg-[#14161A] text-[#D4F018] flex items-center justify-center">
                    <Moon className="w-4 h-4" strokeWidth={1.75} />
                  </span>
                  Evening shift
                </span>
                <span className="text-xs font-mono font-semibold text-lime-800 bg-lime-100 px-2.5 py-0.5 rounded-full">
                  Mon–Sat
                </span>
              </div>

              <div className="mb-4">
                <div className="font-mono font-bold text-3xl sm:text-4xl tracking-tight text-slate-900 tabular-nums">
                  04:00 PM – 10:00 PM
                </div>
                <div className="text-xs text-slate-600 mt-1">6 hours evening floor access</div>
              </div>

              <p className="text-sm text-slate-700 leading-relaxed mb-6">
                {GYM_DATA.timings.shifts[2].bestFor}.
              </p>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-lime-200 text-xs font-mono tabular-nums">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600">Peak window</span>
                <span className="text-lime-800 font-semibold">{GYM_DATA.timings.shifts[2].peakHour}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600">Quietest slots</span>
                <span className="text-slate-900 font-medium text-right">{GYM_DATA.timings.shifts[2].quietHour}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Timetable */}
        <div className="mg-card rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-lime-700" strokeWidth={1.75} />
                <span>Weekly timetable</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Select any day to inspect shift hours</p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {GYM_DATA.timings.schedule.map((d) => (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => setSelectedDay(d.day)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-colors cursor-pointer ${
                    selectedDay === d.day
                      ? 'bg-[#14161A] text-[#D4F018]'
                      : 'bg-stone-100 text-slate-600 hover:text-slate-900 hover:bg-stone-200'
                  }`}
                >
                  {d.day.slice(0, 3)}
                  {d.day === status.dayName && ' · Today'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-3 px-4 font-semibold">Day</th>
                  <th className="py-3 px-4 font-semibold">Morning shift</th>
                  <th className="py-3 px-4 font-semibold">Evening shift</th>
                  <th className="py-3 px-4 font-semibold">Open hours</th>
                  <th className="py-3 px-4 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {GYM_DATA.timings.schedule.map((row) => {
                  const isToday = row.day === status.dayName;
                  const isSelected = row.day === selectedDay;
                  const isSunday = row.day === 'Sunday';

                  return (
                    <tr
                      key={row.day}
                      onClick={() => setSelectedDay(row.day)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-lime-100/70 text-slate-900 font-semibold'
                          : 'hover:bg-stone-50 text-slate-600'
                      }`}
                    >
                      <td className="py-3 px-4 text-slate-900 font-semibold flex items-center gap-2">
                        {row.day}
                        {isToday && (
                          <span className="text-[11px] font-medium text-lime-900 bg-lime-200 px-2 py-0.5 rounded-full">
                            Today
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {isSunday ? <span className="text-slate-400">—</span> : row.morning}
                      </td>
                      <td className="py-3 px-4">
                        {isSunday ? <span className="text-slate-400">—</span> : row.evening}
                      </td>
                      <td className="py-3 px-4">{isSunday ? '0 hrs' : '12 hrs'}</td>
                      <td className="py-3 px-4">
                        {isSunday ? (
                          <span className="text-amber-800 font-medium">Closed</span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-lime-800 font-medium">
                            <Check className="w-3.5 h-3.5" strokeWidth={2} /> Open
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-[13px] text-slate-700 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" strokeWidth={1.75} />
            <p>
              <strong className="font-semibold text-slate-900">Sunday maintenance:</strong>{' '}
              {GYM_DATA.timings.sundayPolicy}
            </p>
          </div>
        </div>

        {/* Hourly Crowd Guide */}
        <div className="mg-card rounded-2xl p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-700" strokeWidth={1.75} />
              <span>Typical floor busyness by hour</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Plan around peak windows when racks and benches are fullest
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {hourlyGuide.map((slot) => (
              <div
                key={slot.time}
                className="p-4 rounded-xl bg-stone-50 border border-[#DFDBD0] flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                    {slot.time}
                  </span>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                      slot.level === 'Busy'
                        ? 'bg-amber-100 text-amber-800 border-amber-300'
                        : slot.level === 'Quiet'
                        ? 'bg-lime-100 text-lime-800 border-lime-300'
                        : slot.level === 'Closed'
                        ? 'bg-stone-200 text-stone-600 border-stone-300'
                        : 'bg-stone-100 text-stone-800 border-stone-300'
                    }`}
                  >
                    {slot.level}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{slot.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
