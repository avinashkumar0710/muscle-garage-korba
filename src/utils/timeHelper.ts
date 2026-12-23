/**
 * Time utility to calculate Muscle Garage Korba live status
 * Muscle Garage operates in IST (UTC+5:30)
 * Morning: 5:00 AM - 11:00 AM
 * Break: 11:00 AM - 4:00 PM
 * Evening: 4:00 PM - 10:00 PM
 * Sunday: Closed
 */

export interface GymStatusInfo {
  isOpen: boolean;
  statusLabel: string;
  badgeColor: 'emerald' | 'amber' | 'rose';
  nextEventText: string;
  currentShift: 'morning' | 'break' | 'evening' | 'sunday_closed' | 'night_closed';
  dayName: string;
  istTimeString: string;
}

export function getKorbaGymStatus(): GymStatusInfo {
  // Get current date in IST (UTC+5:30)
  const now = new Date();
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  const istOffset = 5.5 * 3600000;
  const istDate = new Date(utcMs + istOffset);

  const dayOfWeek = istDate.getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday
  const hours = istDate.getHours();
  const minutes = istDate.getMinutes();
  const currentTotalMinutes = hours * 60 + minutes;

  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = dayNames[dayOfWeek];

  const morningStart = 5 * 60; // 05:00 AM
  const morningEnd = 11 * 60; // 11:00 AM
  const eveningStart = 16 * 60; // 04:00 PM
  const eveningEnd = 22 * 60; // 10:00 PM

  const istTimeString = istDate.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  if (dayOfWeek === 0) {
    // Sunday
    return {
      isOpen: false,
      statusLabel: 'Closed Today (Sunday)',
      badgeColor: 'rose',
      nextEventText: 'Opens Monday at 5:00 AM (Morning Session)',
      currentShift: 'sunday_closed',
      dayName,
      istTimeString,
    };
  }

  // Weekdays & Saturday
  if (currentTotalMinutes >= morningStart && currentTotalMinutes < morningEnd) {
    const minutesLeft = morningEnd - currentTotalMinutes;
    const hoursLeft = Math.floor(minutesLeft / 60);
    const minsRemaining = minutesLeft % 60;
    const timeRemainingStr = hoursLeft > 0 ? `${hoursLeft}h ${minsRemaining}m` : `${minsRemaining}m`;

    return {
      isOpen: true,
      statusLabel: 'Open now · Morning shift',
      badgeColor: 'emerald',
      nextEventText: `Morning shift ends in ${timeRemainingStr} (11:00 AM)`,
      currentShift: 'morning',
      dayName,
      istTimeString,
    };
  }

  if (currentTotalMinutes >= morningEnd && currentTotalMinutes < eveningStart) {
    const minutesToEvening = eveningStart - currentTotalMinutes;
    const hoursToEvening = Math.floor(minutesToEvening / 60);
    const minsRem = minutesToEvening % 60;
    const waitStr = hoursToEvening > 0 ? `${hoursToEvening}h ${minsRem}m` : `${minsRem}m`;

    return {
      isOpen: false,
      statusLabel: 'Midday maintenance break',
      badgeColor: 'amber',
      nextEventText: `Evening shift opens in ${waitStr} (4:00 PM)`,
      currentShift: 'break',
      dayName,
      istTimeString,
    };
  }

  if (currentTotalMinutes >= eveningStart && currentTotalMinutes < eveningEnd) {
    const minutesLeft = eveningEnd - currentTotalMinutes;
    const hoursLeft = Math.floor(minutesLeft / 60);
    const minsRemaining = minutesLeft % 60;
    const timeRemainingStr = hoursLeft > 0 ? `${hoursLeft}h ${minsRemaining}m` : `${minsRemaining}m`;

    return {
      isOpen: true,
      statusLabel: 'Open now · Evening shift',
      badgeColor: 'emerald',
      nextEventText: `Closes in ${timeRemainingStr} (10:00 PM)`,
      currentShift: 'evening',
      dayName,
      istTimeString,
    };
  }

  // Night closed
  const nextDayIsSunday = dayOfWeek === 6;
  return {
    isOpen: false,
    statusLabel: 'Closed for the Night',
    badgeColor: 'rose',
    nextEventText: nextDayIsSunday
      ? 'Next opening: Monday at 5:00 AM (Sunday closed)'
      : 'Reopens tomorrow at 5:00 AM',
    currentShift: 'night_closed',
    dayName,
    istTimeString,
  };
}
