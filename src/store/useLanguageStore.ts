import { create } from "zustand";
import { invoke } from "@tauri-apps/api/core";
import { load, type Store } from "@tauri-apps/plugin-store";
import { TRANSLATIONS, type AppLanguage, type Translations } from "../i18n/translations";

const STORE_FILENAME = "app-settings.json";
const STORE_KEY = "preferences";

let storePromise: Promise<Store | null> | null = null;

async function getStore(): Promise<Store | null> {
  if (!storePromise) {
    storePromise = load(STORE_FILENAME, {
      defaults: {},
      autoSave: false,
    }).catch((err) => {
      console.warn("Dil ayarları deposu başlatılamadı:", err);
      return null;
    });
  }
  return storePromise;
}

function isValidLanguage(value: unknown): value is AppLanguage {
  return value === "tr" || value === "en" || value === "ar";
}

function applyDocumentDirection(lang: AppLanguage) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
}

async function syncTrayLabels(lang: AppLanguage) {
  const t = TRANSLATIONS[lang];
  try {
    await invoke("set_tray_labels", {
      toggleLabel: t.trayToggle,
      quitLabel: t.trayQuit,
    });
  } catch {
    // Gracefully ignore in plain browser preview
  }
}

async function persist(lang: AppLanguage, hasSelectedLanguage: boolean) {
  const store = await getStore();
  if (!store) return;
  try {
    await store.set(STORE_KEY, { language: lang, hasSelectedLanguage });
    await store.save();
  } catch (err) {
    console.error("Dil tercihi kaydedilemedi:", err);
  }
}

interface LanguageState {
  language: AppLanguage;
  hasSelectedLanguage: boolean;
  isHydrated: boolean;

  loadLanguage: () => Promise<void>;
  setLanguage: (lang: AppLanguage, markSelected?: boolean) => void;
  completeOnboarding: (lang: AppLanguage) => void;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: "tr",
  hasSelectedLanguage: false,
  isHydrated: false,

  loadLanguage: async () => {
    if (get().isHydrated) return;

    const store = await getStore();
    if (!store) {
      applyDocumentDirection("tr");
      set({ isHydrated: true });
      return;
    }

    try {
      const saved = await store.get<{
        language?: unknown;
        hasSelectedLanguage?: unknown;
      }>(STORE_KEY);

      const lang: AppLanguage = isValidLanguage(saved?.language) ? saved.language : "tr";
      const hasSelected = saved?.hasSelectedLanguage === true;

      applyDocumentDirection(lang);
      void syncTrayLabels(lang);
      set({
        language: lang,
        hasSelectedLanguage: hasSelected,
        isHydrated: true,
      });
    } catch (err) {
      console.error("Dil tercihi okunamadı:", err);
      applyDocumentDirection("tr");
      set({ isHydrated: true });
    }
  },

  setLanguage: (lang: AppLanguage, markSelected = true) => {
    applyDocumentDirection(lang);
    void syncTrayLabels(lang);
    set({
      language: lang,
      hasSelectedLanguage: markSelected ? true : get().hasSelectedLanguage,
    });
    void persist(lang, markSelected ? true : get().hasSelectedLanguage);
  },

  completeOnboarding: (lang: AppLanguage) => {
    applyDocumentDirection(lang);
    void syncTrayLabels(lang);
    set({ language: lang, hasSelectedLanguage: true });
    void persist(lang, true);
  },
}));

export function useT(): Translations {
  const language = useLanguageStore((s) => s.language);
  return TRANSLATIONS[language];
}
