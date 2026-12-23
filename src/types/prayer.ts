export type PrayerKey = "Fajr" | "Sunrise" | "Dhuhr" | "Asr" | "Maghrib" | "Isha";

export type PrayerAlertMode = "notification" | "chime" | "ezan";

export interface PrayerMeta {
  key: PrayerKey;
  label: string;
  defaultEnabled: boolean;
}

export const PRAYER_LIST: PrayerMeta[] = [
  { key: "Fajr", label: "İmsak", defaultEnabled: true },
  { key: "Sunrise", label: "Güneş", defaultEnabled: false },
  { key: "Dhuhr", label: "Öğle", defaultEnabled: true },
  { key: "Asr", label: "İkindi", defaultEnabled: true },
  { key: "Maghrib", label: "Akşam", defaultEnabled: true },
  { key: "Isha", label: "Yatsı", defaultEnabled: true },
];

export const REMINDER_OPTIONS: Array<{ label: string; value: number }> = [
  { label: "Kapalı", value: 0 },
  { label: "5 dk", value: 5 },
  { label: "10 dk", value: 10 },
  { label: "15 dk", value: 15 },
  { label: "30 dk", value: 30 },
];

export type PrayerTimingsMap = Record<PrayerKey, string>;

export interface DailyPrayerTimings {
  cityId: string;
  cityName: string;
  date: string; // YYYY-MM-DD
  timings: PrayerTimingsMap;
  fetchedAt: number;
}

export interface PersistedPrayerSettings {
  cityId: string;
  enabled: boolean;
  alertMode: PrayerAlertMode;
  ezanVolume: number;
  reminderMinutes: number;
  enabledPrayers: Record<PrayerKey, boolean>;
  minuteOffset: number;
  timings: DailyPrayerTimings | null;
  notifiedKeys: string[];
  customAudioName: string | null;
}

export interface NextPrayerInfo {
  key: PrayerKey;
  label: string;
  time: string;
  remainingMs: number;
  countdownText: string;
  isTomorrow: boolean;
}

export const DEFAULT_ENABLED_PRAYERS: Record<PrayerKey, boolean> = {
  Fajr: true,
  Sunrise: false,
  Dhuhr: true,
  Asr: true,
  Maghrib: true,
  Isha: true,
};
