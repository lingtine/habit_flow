import {
  format,
  subDays,
  differenceInDays,
  parseISO,
  isToday as isTodayFns,
  startOfDay,
} from "date-fns";
import { toZonedTime } from "date-fns-tz";

const TIMEZONE = "Asia/Ho_Chi_Minh";

export function getLocalToday(): Date {
  return startOfDay(toZonedTime(new Date(), TIMEZONE));
}

export function getLocalTodayString(): string {
  return format(getLocalToday(), "yyyy-MM-dd");
}

export function getLast7Days(): string[] {
  const today = getLocalToday();
  return Array.from({ length: 7 }, (_, i) =>
    format(subDays(today, 6 - i), "yyyy-MM-dd")
  );
}

export function formatDateShort(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, "EEE");
}

export function formatDateDay(dateStr: string): string {
  return format(parseISO(dateStr), "d");
}

export function formatDateFull(dateStr: string): string {
  return format(parseISO(dateStr), "MMM d, yyyy");
}

export function isToday(dateStr: string): boolean {
  return dateStr === getLocalTodayString();
}

export function isTodayDate(date: Date): boolean {
  return isTodayFns(date);
}

/**
 * Streak rule: consecutive check-ins where gap between any two <= 3 days.
 * If today - last_checkin > 3 => current_streak = 0.
 */
export function calculateStreaks(checkinDates: string[]): {
  currentStreak: number;
  longestStreak: number;
} {
  if (checkinDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const sorted = [...checkinDates].sort();
  const today = getLocalTodayString();
  const lastCheckin = sorted[sorted.length - 1];
  const daysSinceLast = differenceInDays(parseISO(today), parseISO(lastCheckin));

  let currentStreak = 1;
  let longestStreak = 1;
  let tempStreak = 1;

  for (let i = sorted.length - 1; i > 0; i--) {
    const gap = differenceInDays(parseISO(sorted[i]), parseISO(sorted[i - 1]));
    if (gap <= 3) {
      tempStreak++;
    } else {
      if (i === sorted.length - 1 || tempStreak >= currentStreak) {
        longestStreak = Math.max(longestStreak, tempStreak);
      }
      tempStreak = 1;
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);

  tempStreak = 1;
  for (let i = sorted.length - 1; i > 0; i--) {
    const gap = differenceInDays(parseISO(sorted[i]), parseISO(sorted[i - 1]));
    if (gap <= 3) {
      tempStreak++;
    } else {
      break;
    }
  }
  currentStreak = daysSinceLast > 3 ? 0 : tempStreak;

  return { currentStreak, longestStreak };
}
