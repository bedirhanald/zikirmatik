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
      console.warn("Uygulama ayarları deposu başlatılamadı:", err);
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

async function syncCloseToTray(enabled: boolean) {
  try {
    await invoke("set_close_to_tray", { enabled });
  } catch {
    // Gracefully ignore in plain browser preview
  }
}

async function persist(
  lang: AppLanguage,
  hasSelectedLanguage: boolean,
  closeToTray: boolean,
) {
  const store = await getStore();
  if (!store) return;
  try {
    await store.set(STORE_KEY, { language: lang, hasSelectedLanguage, closeToTray });
    await store.save();
  } catch (err) {
    console.error("Uygulama ayarları kaydedilemedi:", err);
  }
}

interface LanguageState {
  language: AppLanguage;
  hasSelectedLanguage: boolean;
  closeToTray: boolean;
  isHydrated: boolean;

  loadLanguage: () => Promise<void>;
  setLanguage: (lang: AppLanguage, markSelected?: boolean) => void;
  setCloseToTray: (enabled: boolean) => void;
  completeOnboarding: (lang: AppLanguage) => void;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: "tr",
  hasSelectedLanguage: false,
  closeToTray: true,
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
        closeToTray?: unknown;
      }>(STORE_KEY);

      const lang: AppLanguage = isValidLanguage(saved?.language) ? saved.language : "tr";
      const hasSelected = saved?.hasSelectedLanguage === true;
      const closeToTray = typeof saved?.closeToTray === "boolean" ? saved.closeToTray : true;

      applyDocumentDirection(lang);
      void syncTrayLabels(lang);
      void syncCloseToTray(closeToTray);
      set({
        language: lang,
        hasSelectedLanguage: hasSelected,
        closeToTray,
        isHydrated: true,
      });
    } catch (err) {
      console.error("Uygulama ayarları okunamadı:", err);
      applyDocumentDirection("tr");
      set({ isHydrated: true });
    }
  },

  setLanguage: (lang: AppLanguage, markSelected = true) => {
    const state = get();
    const nextSelected = markSelected ? true : state.hasSelectedLanguage;
    applyDocumentDirection(lang);
    void syncTrayLabels(lang);
    set({
      language: lang,
      hasSelectedLanguage: nextSelected,
    });
    void persist(lang, nextSelected, state.closeToTray);
  },

  setCloseToTray: (enabled: boolean) => {
    const state = get();
    void syncCloseToTray(enabled);
    set({ closeToTray: enabled });
    void persist(state.language, state.hasSelectedLanguage, enabled);
  },

  completeOnboarding: (lang: AppLanguage) => {
    const state = get();
    applyDocumentDirection(lang);
    void syncTrayLabels(lang);
    void syncCloseToTray(state.closeToTray);
    set({ language: lang, hasSelectedLanguage: true });
    void persist(lang, true, state.closeToTray);
  },
}));

export function useT(): Translations {
  const language = useLanguageStore((s) => s.language);
  return TRANSLATIONS[language];
}
