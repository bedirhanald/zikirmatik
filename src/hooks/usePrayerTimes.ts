import { useEffect, useState } from "react";
import {
  isPermissionGranted,
  requestPermission,
  sendNotification,
} from "@tauri-apps/plugin-notification";
import { getCityById } from "../data/turkishCities";
import { getLocalDateKey } from "../types/dhikr";
import { PRAYER_LIST, type NextPrayerInfo } from "../types/prayer";
import {
  applyOffsetToTimeString,
  computeNextPrayer,
  parseTimeToTodayDate,
} from "../utils/prayerService";
import { playPrayerReminderChime } from "../utils/audio";
import { usePrayerStore } from "../store/usePrayerStore";
import { useLanguageStore } from "../store/useLanguageStore";
import { TRANSLATIONS } from "../i18n/translations";

export async function dispatchWindowsNotification(title: string, body: string): Promise<boolean> {
  try {
    let granted = await isPermissionGranted();
    if (!granted) {
      const permission = await requestPermission();
      granted = permission === "granted";
    }
    if (!granted) return false;
    sendNotification({ title, body });
    return true;
  } catch (err) {
    console.warn("Bildirim gönderilemedi:", err);
    return false;
  }
}

export function usePrayerTimes(): NextPrayerInfo | null {
  const isHydrated = usePrayerStore((s) => s.isHydrated);
  const timings = usePrayerStore((s) => s.timings);
  const minuteOffset = usePrayerStore((s) => s.minuteOffset);
  const loadPrayerSettings = usePrayerStore((s) => s.loadPrayerSettings);

  const [nextPrayer, setNextPrayer] = useState<NextPrayerInfo | null>(null);

  useEffect(() => {
    void loadPrayerSettings();
  }, [loadPrayerSettings]);

  // Ask notification permission softly once hydrated & enabled
  useEffect(() => {
    if (!isHydrated) return;
    void isPermissionGranted()
      .then((granted) => {
        if (!granted) return requestPermission();
        return "granted";
      })
      .catch(() => {});
  }, [isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;

    const tick = () => {
      const state = usePrayerStore.getState();
      const now = new Date();
      const todayKey = getLocalDateKey(now);

      // Refresh automatically if calendar day rolled over
      if (state.timings && state.timings.date !== todayKey && !state.isLoading) {
        void state.refreshTimings(true);
      }

      if (!state.timings) {
        setNextPrayer(null);
        return;
      }

      setNextPrayer(computeNextPrayer(state.timings.timings, state.minuteOffset, now));

      if (!state.enabled || state.timings.date !== todayKey) {
        return;
      }

      const cityName = getCityById(state.cityId).name;
      const t = TRANSLATIONS[useLanguageStore.getState().language];

      for (const meta of PRAYER_LIST) {
        if (!state.enabledPrayers[meta.key]) continue;

        const prayerLabel = t.prayers[meta.key];
        const prayerTimeStr = state.timings.timings[meta.key];
        const prayerDate = parseTimeToTodayDate(prayerTimeStr, state.minuteOffset, now);
        const adjustedLabel = applyOffsetToTimeString(prayerTimeStr, state.minuteOffset);
        const diffMs = now.getTime() - prayerDate.getTime();

        // 1. Exact prayer time trigger (0..59s window)
        const exactId = `${todayKey}:${meta.key}:exact`;
        if (diffMs >= 0 && diffMs < 60_000 && !state.notifiedKeys.includes(exactId)) {
          state.markNotified(exactId);

          const title = t.notifExactTitle(prayerLabel, adjustedLabel);
          const body = t.notifExactBody(cityName, prayerLabel);
          void dispatchWindowsNotification(title, body);

          if (state.alertMode === "ezan") {
            void state.playEzan(t.ezanBannerTitle(prayerLabel, adjustedLabel));
          } else if (state.alertMode === "chime") {
            playPrayerReminderChime();
          }
        }

        // 2. Pre-prayer reminder trigger
        if (state.reminderMinutes > 0) {
          const reminderDate = new Date(
            prayerDate.getTime() - state.reminderMinutes * 60_000,
          );
          const remDiffMs = now.getTime() - reminderDate.getTime();
          const remId = `${todayKey}:${meta.key}:reminder:${state.reminderMinutes}`;

          if (
            remDiffMs >= 0 &&
            remDiffMs < 60_000 &&
            !state.notifiedKeys.includes(remId)
          ) {
            state.markNotified(remId);

            const title = t.notifReminderTitle(prayerLabel, state.reminderMinutes);
            const body = t.notifReminderBody(cityName, adjustedLabel);
            void dispatchWindowsNotification(title, body);

            if (state.alertMode !== "notification") {
              playPrayerReminderChime();
            }
          }
        }
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [isHydrated, timings, minuteOffset]);

  return nextPrayer;
}
