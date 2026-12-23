import { create } from "zustand";
import { load, type Store } from "@tauri-apps/plugin-store";
import { DEFAULT_CITY_ID, getCityById } from "../data/turkishCities";
import { getLocalDateKey } from "../types/dhikr";
import {
  DEFAULT_ENABLED_PRAYERS,
  type DailyPrayerTimings,
  type PersistedPrayerSettings,
  type PrayerAlertMode,
  type PrayerKey,
} from "../types/prayer";
import { fetchPrayerTimings } from "../utils/prayerService";
import {
  playEzanAudio,
  setEzanPlaybackVolume,
  setEzanPlayingListener,
  stopEzanAudio,
} from "../utils/ezanPlayer";
import { clearCustomEzanFile, saveCustomEzanFile } from "../utils/customEzanDb";
import { useLanguageStore } from "./useLanguageStore";
import { TRANSLATIONS } from "../i18n/translations";

const STORE_FILENAME = "prayer-data.json";
const STORE_KEY = "settings";

let storePromise: Promise<Store | null> | null = null;

async function getStore(): Promise<Store | null> {
  if (!storePromise) {
    storePromise = load(STORE_FILENAME, {
      defaults: {},
      autoSave: false,
    }).catch((err) => {
      console.warn("Ezan store başlatılamadı:", err);
      return null;
    });
  }
  return storePromise;
}

function toPersisted(state: PrayerState): PersistedPrayerSettings {
  return {
    cityId: state.cityId,
    enabled: state.enabled,
    alertMode: state.alertMode,
    ezanVolume: state.ezanVolume,
    reminderMinutes: state.reminderMinutes,
    enabledPrayers: state.enabledPrayers,
    minuteOffset: state.minuteOffset,
    timings: state.timings,
    notifiedKeys: state.notifiedKeys,
    customAudioName: state.customAudioName,
  };
}

async function saveNow(state: PrayerState) {
  const store = await getStore();
  if (!store) return;
  try {
    await store.set(STORE_KEY, toPersisted(state));
    await store.save();
  } catch (err) {
    console.error("Ezan ayarları kaydedilemedi:", err);
  }
}

interface PrayerState extends PersistedPrayerSettings {
  isHydrated: boolean;
  isLoading: boolean;
  error: string | null;
  isEzanPlaying: boolean;
  activeBannerText: string | null;

  loadPrayerSettings: () => Promise<void>;
  refreshTimings: (force?: boolean) => Promise<void>;
  setCity: (cityId: string) => Promise<void>;
  setEnabled: (enabled: boolean) => void;
  setAlertMode: (mode: PrayerAlertMode) => void;
  setEzanVolume: (volume: number) => void;
  setReminderMinutes: (minutes: number) => void;
  togglePrayerEnabled: (key: PrayerKey) => void;
  setMinuteOffset: (offset: number) => void;
  markNotified: (key: string) => void;
  playEzan: (bannerText?: string) => Promise<void>;
  stopEzan: () => void;
  uploadCustomEzan: (file: File) => Promise<void>;
  resetCustomEzan: () => Promise<void>;
  clearBanner: () => void;
}

export const usePrayerStore = create<PrayerState>((set, get) => {
  setEzanPlayingListener((playing) => {
    set((s) => ({
      isEzanPlaying: playing,
      activeBannerText: playing ? s.activeBannerText : null,
    }));
  });

  return {
    cityId: DEFAULT_CITY_ID,
    enabled: true,
    alertMode: "ezan",
    ezanVolume: 0.75,
    reminderMinutes: 15,
    enabledPrayers: { ...DEFAULT_ENABLED_PRAYERS },
    minuteOffset: 0,
    timings: null,
    notifiedKeys: [],
    customAudioName: null,

    isHydrated: false,
    isLoading: false,
    error: null,
    isEzanPlaying: false,
    activeBannerText: null,

    loadPrayerSettings: async () => {
      if (get().isHydrated) return;

      const store = await getStore();
      if (!store) {
        set({ isHydrated: true });
        void get().refreshTimings(false);
        return;
      }

      try {
        const saved = await store.get<Partial<PersistedPrayerSettings>>(STORE_KEY);
        const today = getLocalDateKey();

        if (saved) {
          const validCity = getCityById(saved.cityId ?? DEFAULT_CITY_ID);
          const mergedPrayers: Record<PrayerKey, boolean> = {
            ...DEFAULT_ENABLED_PRAYERS,
            ...(saved.enabledPrayers ?? {}),
          };

          // Keep only today's notification keys
          const freshKeys = Array.isArray(saved.notifiedKeys)
            ? saved.notifiedKeys.filter((k) => typeof k === "string" && k.startsWith(`${today}:`))
            : [];

          const cachedTimings: DailyPrayerTimings | null =
            saved.timings &&
            saved.timings.cityId === validCity.id &&
            saved.timings.timings
              ? saved.timings
              : null;

          set({
            cityId: validCity.id,
            enabled: typeof saved.enabled === "boolean" ? saved.enabled : true,
            alertMode:
              saved.alertMode === "notification" ||
              saved.alertMode === "chime" ||
              saved.alertMode === "ezan"
                ? saved.alertMode
                : "ezan",
            ezanVolume:
              typeof saved.ezanVolume === "number"
                ? Math.max(0.05, Math.min(1, saved.ezanVolume))
                : 0.75,
            reminderMinutes:
              typeof saved.reminderMinutes === "number" && saved.reminderMinutes >= 0
                ? saved.reminderMinutes
                : 15,
            enabledPrayers: mergedPrayers,
            minuteOffset:
              typeof saved.minuteOffset === "number"
                ? Math.max(-15, Math.min(15, saved.minuteOffset))
                : 0,
            timings: cachedTimings,
            notifiedKeys: freshKeys,
            customAudioName:
              typeof saved.customAudioName === "string" ? saved.customAudioName : null,
            isHydrated: true,
          });
        } else {
          set({ isHydrated: true });
        }
      } catch (err) {
        console.error("Ezan ayarları okunamadı:", err);
        set({ isHydrated: true });
      }

      void get().refreshTimings(false);
    },

    refreshTimings: async (force = false) => {
      const state = get();
      const today = getLocalDateKey();

      if (
        !force &&
        state.timings &&
        state.timings.cityId === state.cityId &&
        state.timings.date === today
      ) {
        return;
      }

      set({ isLoading: true, error: null });
      try {
        const fetched = await fetchPrayerTimings(state.cityId, new Date());
        set({
          timings: fetched,
          isLoading: false,
          error: null,
        });
        void saveNow(get());
      } catch (err) {
        const t = TRANSLATIONS[useLanguageStore.getState().language];
        const msg = err instanceof Error ? err.message : t.fetchGenericError;
        set({ isLoading: false, error: msg });
      }
    },

    setCity: async (cityId: string) => {
      const city = getCityById(cityId);
      set({
        cityId: city.id,
        notifiedKeys: [],
        error: null,
      });
      void saveNow(get());
      await get().refreshTimings(true);
    },

    setEnabled: (enabled: boolean) => {
      set({ enabled });
      if (!enabled) {
        stopEzanAudio();
      }
      void saveNow(get());
    },

    setAlertMode: (alertMode: PrayerAlertMode) => {
      set({ alertMode });
      if (alertMode !== "ezan") {
        stopEzanAudio();
      }
      void saveNow(get());
    },

    setEzanVolume: (ezanVolume: number) => {
      const clamped = Math.max(0.05, Math.min(1, ezanVolume));
      setEzanPlaybackVolume(clamped);
      set({ ezanVolume: clamped });
      void saveNow(get());
    },

    setReminderMinutes: (reminderMinutes: number) => {
      set({ reminderMinutes });
      void saveNow(get());
    },

    togglePrayerEnabled: (key: PrayerKey) => {
      set((s) => ({
        enabledPrayers: {
          ...s.enabledPrayers,
          [key]: !s.enabledPrayers[key],
        },
      }));
      void saveNow(get());
    },

    setMinuteOffset: (offset: number) => {
      const clamped = Math.max(-15, Math.min(15, Math.round(offset)));
      set({ minuteOffset: clamped });
      void saveNow(get());
    },

    markNotified: (key: string) => {
      const today = getLocalDateKey();
      set((s) => {
        if (s.notifiedKeys.includes(key)) return s;
        const filtered = s.notifiedKeys.filter((k) => k.startsWith(`${today}:`));
        return { notifiedKeys: [...filtered, key] };
      });
      void saveNow(get());
    },

    playEzan: async (bannerText?: string) => {
      set({ activeBannerText: bannerText ?? "Ezan okunuyor..." });
      const ok = await playEzanAudio(get().ezanVolume);
      if (!ok) {
        set({ isEzanPlaying: false, activeBannerText: null });
      }
    },

    stopEzan: () => {
      stopEzanAudio();
      set({ isEzanPlaying: false, activeBannerText: null });
    },

    uploadCustomEzan: async (file: File) => {
      const savedName = await saveCustomEzanFile(file);
      set({ customAudioName: savedName });
      void saveNow(get());
    },

    resetCustomEzan: async () => {
      await clearCustomEzanFile();
      set({ customAudioName: null });
      void saveNow(get());
    },

    clearBanner: () => {
      set({ activeBannerText: null });
    },
  };
});
