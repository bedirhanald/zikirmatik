import { getCityById } from "../data/turkishCities";
import { getLocalDateKey } from "../types/dhikr";
import {
  PRAYER_LIST,
  type DailyPrayerTimings,
  type NextPrayerInfo,
  type PrayerKey,
  type PrayerTimingsMap,
} from "../types/prayer";
import { useLanguageStore } from "../store/useLanguageStore";
import { TRANSLATIONS } from "../i18n/translations";

interface AladhanResponse {
  code?: number;
  data?: {
    timings?: Record<string, string>;
  };
}

function cleanTimeString(raw: string | undefined): string | null {
  if (!raw) return null;
  const match = raw.match(/^(\d{1,2}:\d{2})/);
  if (!match) return null;
  const [hStr, mStr] = match[1].split(":");
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatDateForAladhan(date: Date = new Date()): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const y = date.getFullYear();
  return `${d}-${m}-${y}`;
}

/**
 * Fetches daily prayer times for a Turkish province using AlAdhan API (method=13 = Diyanet).
 */
export async function fetchPrayerTimings(
  cityId: string,
  date: Date = new Date(),
): Promise<DailyPrayerTimings> {
  const city = getCityById(cityId);
  const apiDate = formatDateForAladhan(date);
  const url = `https://api.aladhan.com/v1/timingsByCity/${apiDate}?city=${encodeURIComponent(
    city.apiName,
  )}&country=Turkey&method=13`;

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  const t = TRANSLATIONS[useLanguageStore.getState().language];

  if (!response.ok) {
    throw new Error(t.fetchTimesError(response.status));
  }

  const json = (await response.json()) as AladhanResponse;
  const rawTimings = json.data?.timings;
  if (!rawTimings) {
    throw new Error(t.fetchInvalidError);
  }

  const timings = {} as PrayerTimingsMap;
  for (const meta of PRAYER_LIST) {
    const cleaned = cleanTimeString(rawTimings[meta.key]);
    if (!cleaned) {
      throw new Error(t.fetchMissingPrayer(t.prayers[meta.key]));
    }
    timings[meta.key] = cleaned;
  }

  return {
    cityId: city.id,
    cityName: city.name,
    date: getLocalDateKey(date),
    timings,
    fetchedAt: Date.now(),
  };
}

export function parseTimeToTodayDate(timeHHMM: string, offsetMinutes = 0, baseDate = new Date()): Date {
  const [hStr, mStr] = timeHHMM.split(":");
  const h = Number.parseInt(hStr, 10);
  const m = Number.parseInt(mStr, 10);
  const dt = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate(),
    h,
    m,
    0,
    0,
  );
  if (offsetMinutes !== 0) {
    dt.setMinutes(dt.getMinutes() + offsetMinutes);
  }
  return dt;
}

export function applyOffsetToTimeString(timeHHMM: string, offsetMinutes: number): string {
  const dt = parseTimeToTodayDate(timeHHMM, offsetMinutes);
  return `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}`;
}

export function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function computeNextPrayer(
  timings: PrayerTimingsMap,
  offsetMinutes = 0,
  now: Date = new Date(),
): NextPrayerInfo {
  for (const meta of PRAYER_LIST) {
    const prayerDate = parseTimeToTodayDate(timings[meta.key], offsetMinutes, now);
    if (prayerDate.getTime() > now.getTime()) {
      const remainingMs = prayerDate.getTime() - now.getTime();
      return {
        key: meta.key,
        label: meta.label,
        time: applyOffsetToTimeString(timings[meta.key], offsetMinutes),
        remainingMs,
        countdownText: formatCountdown(remainingMs),
        isTomorrow: false,
      };
    }
  }

  // All prayers passed for today → roll over to tomorrow's Fajr estimate
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const nextFajrDate = parseTimeToTodayDate(timings.Fajr, offsetMinutes, tomorrow);
  const remainingMs = nextFajrDate.getTime() - now.getTime();
  return {
    key: "Fajr" as PrayerKey,
    label: "İmsak",
    time: applyOffsetToTimeString(timings.Fajr, offsetMinutes),
    remainingMs,
    countdownText: formatCountdown(remainingMs),
    isTomorrow: true,
  };
}
