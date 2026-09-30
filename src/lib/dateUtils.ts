/**
 * Date and Time utilities for Evinous Intelligence Cards.
 * Implements 7:00 PM IST (Indian Standard Time, UTC+5:30) 24-hour cycle boundary:
 * - Cards synthesized/created at or after 19:00 IST belong to the next day's cycle.
 * - Cards synthesized/created before 19:00 IST belong to the same day's cycle.
 */

// IST is UTC + 5 hours 30 minutes = 330 minutes
export const IST_OFFSET_MINUTES = 330;
export const IST_OFFSET_MS = IST_OFFSET_MINUTES * 60 * 1000;
export const CUTOFF_HOUR_IST = 19; // 7:00 PM

export interface ISTDateComponents {
  year: number;
  month: number; // 1-12
  day: number;   // 1-31
  hour: number;  // 0-23
  minute: number;// 0-59
  second: number;// 0-59
  rawDate: Date;
}

/**
 * Returns exact IST date components regardless of user's local timezone.
 */
export function getISTComponents(dateOrIso?: string | Date | number | null): ISTDateComponents {
  const d = dateOrIso ? new Date(dateOrIso) : new Date();
  const validDate = isNaN(d.getTime()) ? new Date() : d;

  // Add 5h 30m to UTC epoch to get exact IST representation in UTC getters
  const istEpoch = validDate.getTime() + IST_OFFSET_MS;
  const istDate = new Date(istEpoch);

  return {
    year: istDate.getUTCFullYear(),
    month: istDate.getUTCMonth() + 1,
    day: istDate.getUTCDate(),
    hour: istDate.getUTCHours(),
    minute: istDate.getUTCMinutes(),
    second: istDate.getUTCSeconds(),
    rawDate: validDate,
  };
}

/**
 * Returns the cycle date key in YYYY-MM-DD format based on 7:00 PM IST cutoff.
 * If hour >= 19: rolls into the next calendar day.
 * If hour < 19: stays on the current calendar day.
 */
export function getISTCycleKey(dateOrIso?: string | Date | number | null): string {
  const ist = getISTComponents(dateOrIso);

  // If at or after 7:00 PM IST (19:00), shift to next calendar day
  let targetYear = ist.year;
  let targetMonth = ist.month;
  let targetDay = ist.day;

  if (ist.hour >= CUTOFF_HOUR_IST) {
    // Add 1 day
    const nextDay = new Date(Date.UTC(ist.year, ist.month - 1, ist.day + 1));
    targetYear = nextDay.getUTCFullYear();
    targetMonth = nextDay.getUTCMonth() + 1;
    targetDay = nextDay.getUTCDate();
  }

  const mm = String(targetMonth).padStart(2, '0');
  const dd = String(targetDay).padStart(2, '0');
  return `${targetYear}-${mm}-${dd}`;
}

/**
 * Returns the cycle key for "Current / Active Now" in IST.
 */
export function getCurrentISTCycleKey(): string {
  return getISTCycleKey(new Date());
}

/**
 * Formats a cycle key (YYYY-MM-DD) into human-friendly strings:
 * - Label: e.g. "Today's Cycle (Oct 1)" or "Sep 30, 2026"
 * - Window: e.g. "Sep 30 7:00 PM IST → Oct 01 7:00 PM IST"
 */
export function formatCycleMetadata(cycleKey: string): {
  key: string;
  label: string;
  displayDate: string;
  cycleWindow: string;
  isToday: boolean;
  isYesterday: boolean;
} {
  const [yearStr, monthStr, dayStr] = cycleKey.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const day = parseInt(dayStr, 10);

  const cycleDate = new Date(Date.UTC(year, month - 1, day));
  const prevDate = new Date(Date.UTC(year, month - 1, day - 1));

  const currentKey = getCurrentISTCycleKey();
  const isToday = cycleKey === currentKey;

  // Compute yesterday's key relative to currentKey
  const [curY, curM, curD] = currentKey.split('-').map(Number);
  const yestDate = new Date(Date.UTC(curY, curM - 1, curD - 1));
  const yestKey = `${yestDate.getUTCFullYear()}-${String(yestDate.getUTCMonth() + 1).padStart(2, '0')}-${String(yestDate.getUTCDate()).padStart(2, '0')}`;
  const isYesterday = cycleKey === yestKey;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fullMonthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const cycleDayName = cycleDate.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  const displayDate = `${monthNames[month - 1]} ${day}, ${year}`;
  const fullDisplayDate = `${cycleDayName}, ${fullMonthNames[month - 1]} ${day}, ${year}`;

  const prevMonthName = monthNames[prevDate.getUTCMonth()];
  const prevDay = prevDate.getUTCDate();
  const curMonthName = monthNames[month - 1];

  const cycleWindow = `${prevMonthName} ${prevDay}, 7:00 PM IST → ${curMonthName} ${day}, 7:00 PM IST`;

  let label = fullDisplayDate;
  if (isToday) {
    label = `Today's Cycle (${displayDate})`;
  } else if (isYesterday) {
    label = `Yesterday's Cycle (${displayDate})`;
  }

  return {
    key: cycleKey,
    label,
    displayDate,
    cycleWindow,
    isToday,
    isYesterday,
  };
}

/**
 * Returns formatted IST timestamp string for card provenance display.
 */
export function formatISTDateTime(dateOrIso?: string | Date | number | null): string {
  if (!dateOrIso) return 'Just now';
  const ist = getISTComponents(dateOrIso);
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hour12 = ist.hour % 12 || 12;
  const ampm = ist.hour >= 12 ? 'PM' : 'AM';
  const minuteStr = String(ist.minute).padStart(2, '0');
  return `${monthNames[ist.month - 1]} ${ist.day}, ${hour12}:${minuteStr} ${ampm} IST`;
}
