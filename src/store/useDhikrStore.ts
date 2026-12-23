import { create } from "zustand";
import { load, type Store } from "@tauri-apps/plugin-store";
import {
  DEFAULT_HOTKEY,
  DEFAULT_PROFILES,
  getLocalDateKey,
  type DailyHistoryEntry,
  type DhikrHistoryMap,
  type DhikrProfile,
  type PersistedDhikrData,
} from "../types/dhikr";
import { playTargetChime, playTickSound } from "../utils/audio";

const STORE_FILENAME = "dhikr-data.json";
const STORE_KEY = "state";

let storePromise: Promise<Store | null> | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

async function getStore(): Promise<Store | null> {
  if (!storePromise) {
    storePromise = load(STORE_FILENAME, {
      defaults: {},
      autoSave: false,
    }).catch((err) => {
      console.warn("Store başlatılamadı (tarayıcı önizlemesi olabilir):", err);
      return null;
    });
  }
  return storePromise;
}

function cloneDefaultProfiles(): DhikrProfile[] {
  return DEFAULT_PROFILES.map((p) => ({ ...p }));
}

function sanitizeHistory(raw: unknown): DhikrHistoryMap {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: DhikrHistoryMap = {};
  for (const [dateKey, val] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !val || typeof val !== "object") continue;
    const entry = val as Partial<DailyHistoryEntry>;
    const total = typeof entry.total === "number" && entry.total >= 0 ? Math.floor(entry.total) : 0;
    const byProfile: Record<string, number> = {};
    if (entry.byProfile && typeof entry.byProfile === "object" && !Array.isArray(entry.byProfile)) {
      for (const [pid, count] of Object.entries(entry.byProfile)) {
        if (typeof count === "number" && count > 0) {
          byProfile[pid] = Math.floor(count);
        }
      }
    }
    if (total > 0 || Object.keys(byProfile).length > 0) {
      result[dateKey] = { total, byProfile };
    }
  }
  return result;
}

function buildPersistedPayload(state: DhikrState): PersistedDhikrData {
  return {
    profiles: state.profiles,
    activeProfileId: state.activeProfileId,
    dailyTotal: state.dailyTotal,
    dailyDate: state.dailyDate,
    history: state.history,
    soundEnabled: state.soundEnabled,
    targetSoundEnabled: state.targetSoundEnabled,
    hotkeyEnabled: state.hotkeyEnabled,
    hotkey: state.hotkey,
  };
}

function scheduleSave(state: DhikrState, immediate = false): void {
  const flush = async () => {
    const store = await getStore();
    if (!store) return;
    try {
      await store.set(STORE_KEY, buildPersistedPayload(state));
      await store.save();
    } catch (err) {
      console.error("Veriler kaydedilemedi:", err);
    }
  };

  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }

  if (immediate) {
    void flush();
  } else {
    saveTimer = setTimeout(() => {
      saveTimer = null;
      void flush();
    }, 150);
  }
}

interface DhikrState extends PersistedDhikrData {
  isHydrated: boolean;
  isMiniMode: boolean;
  lastIncrementAt: number;
  targetJustReachedAt: number;

  loadFromStore: () => Promise<void>;
  incrementActive: () => void;
  resetActive: () => void;
  resetDaily: () => void;
  selectProfile: (id: string) => void;
  addProfile: (name: string, target: number | null) => void;
  deleteProfile: (id: string) => void;
  setSoundEnabled: (enabled: boolean) => void;
  setTargetSoundEnabled: (enabled: boolean) => void;
  setHotkeyEnabled: (enabled: boolean) => void;
  setIsMiniMode: (mini: boolean) => void;
}

export const useDhikrStore = create<DhikrState>((set, get) => ({
  profiles: cloneDefaultProfiles(),
  activeProfileId: DEFAULT_PROFILES[0].id,
  dailyTotal: 0,
  dailyDate: getLocalDateKey(),
  history: {},
  soundEnabled: true,
  targetSoundEnabled: true,
  hotkeyEnabled: true,
  hotkey: DEFAULT_HOTKEY,
  isHydrated: false,
  isMiniMode: false,
  lastIncrementAt: 0,
  targetJustReachedAt: 0,

  loadFromStore: async () => {
    if (get().isHydrated) return;

    const today = getLocalDateKey();
    const store = await getStore();
    if (!store) {
      set({ isHydrated: true, dailyDate: today });
      return;
    }

    try {
      const saved = await store.get<Partial<PersistedDhikrData>>(STORE_KEY);
      if (!saved) {
        set({ isHydrated: true, dailyDate: today });
        scheduleSave(get(), true);
        return;
      }

      const rawProfiles =
        Array.isArray(saved.profiles) && saved.profiles.length > 0
          ? saved.profiles.filter(
              (p): p is DhikrProfile =>
                Boolean(p) &&
                typeof p.id === "string" &&
                typeof p.name === "string" &&
                typeof p.count === "number",
            )
          : cloneDefaultProfiles();

      // Ensure all default profiles remain present
      const existingIds = new Set(rawProfiles.map((p) => p.id));
      const mergedProfiles = [...rawProfiles];
      for (const def of DEFAULT_PROFILES) {
        if (!existingIds.has(def.id)) {
          mergedProfiles.push({ ...def });
        }
      }

      const activeId = mergedProfiles.some((p) => p.id === saved.activeProfileId)
        ? (saved.activeProfileId as string)
        : mergedProfiles[0].id;

      const history = sanitizeHistory(saved.history);

      // Migrate legacy dailyTotal into history if saved date matches and isn't recorded yet
      const savedDate = typeof saved.dailyDate === "string" ? saved.dailyDate : today;
      const savedDailyTotal =
        typeof saved.dailyTotal === "number" && saved.dailyTotal > 0
          ? Math.floor(saved.dailyTotal)
          : 0;
      let migrated = false;
      if (savedDailyTotal > 0 && !history[savedDate]) {
        history[savedDate] = {
          total: savedDailyTotal,
          byProfile: { [activeId]: savedDailyTotal },
        };
        migrated = true;
      }

      const isSameDay = savedDate === today;
      const dailyTotal = history[today]?.total ?? (isSameDay ? savedDailyTotal : 0);

      set({
        profiles: mergedProfiles,
        activeProfileId: activeId,
        dailyTotal,
        dailyDate: today,
        history,
        soundEnabled: typeof saved.soundEnabled === "boolean" ? saved.soundEnabled : true,
        targetSoundEnabled:
          typeof saved.targetSoundEnabled === "boolean" ? saved.targetSoundEnabled : true,
        hotkeyEnabled: typeof saved.hotkeyEnabled === "boolean" ? saved.hotkeyEnabled : true,
        hotkey: typeof saved.hotkey === "string" && saved.hotkey ? saved.hotkey : DEFAULT_HOTKEY,
        isHydrated: true,
      });

      if (!isSameDay || migrated) {
        scheduleSave(get(), true);
      }
    } catch (err) {
      console.error("Kaydedilen veriler okunamadı:", err);
      set({ isHydrated: true, dailyDate: today });
    }
  },

  incrementActive: () => {
    const state = get();
    const today = getLocalDateKey();

    let hitTarget = false;
    const updatedProfiles = state.profiles.map((profile) => {
      if (profile.id !== state.activeProfileId) return profile;
      const nextCount = profile.count + 1;
      if (profile.target !== null && profile.target > 0 && nextCount === profile.target) {
        hitTarget = true;
      }
      return { ...profile, count: nextCount };
    });

    const prevEntry = state.history[today] ?? { total: 0, byProfile: {} };
    const nextTotal = prevEntry.total + 1;
    const nextEntry: DailyHistoryEntry = {
      total: nextTotal,
      byProfile: {
        ...prevEntry.byProfile,
        [state.activeProfileId]: (prevEntry.byProfile[state.activeProfileId] ?? 0) + 1,
      },
    };
    const nextHistory: DhikrHistoryMap = {
      ...state.history,
      [today]: nextEntry,
    };

    if (state.soundEnabled) {
      playTickSound();
    }
    if (hitTarget && state.targetSoundEnabled) {
      playTargetChime();
    }

    const now = Date.now();
    set({
      profiles: updatedProfiles,
      dailyTotal: nextTotal,
      dailyDate: today,
      history: nextHistory,
      lastIncrementAt: now,
      targetJustReachedAt: hitTarget ? now : state.targetJustReachedAt,
    });

    scheduleSave(get());
  },

  resetActive: () => {
    const state = get();
    const updatedProfiles = state.profiles.map((profile) =>
      profile.id === state.activeProfileId ? { ...profile, count: 0 } : profile,
    );
    set({ profiles: updatedProfiles });
    scheduleSave(get(), true);
  },

  resetDaily: () => {
    const today = getLocalDateKey();
    const nextHistory = { ...get().history };
    delete nextHistory[today];
    set({ dailyTotal: 0, dailyDate: today, history: nextHistory });
    scheduleSave(get(), true);
  },

  selectProfile: (id: string) => {
    const state = get();
    if (state.activeProfileId === id) return;
    if (!state.profiles.some((p) => p.id === id)) return;
    set({ activeProfileId: id });
    scheduleSave(get(), true);
  },

  addProfile: (name: string, target: number | null) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const normalizedTarget =
      target !== null && Number.isFinite(target) && target > 0 ? Math.floor(target) : null;

    const newProfile: DhikrProfile = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: trimmed,
      count: 0,
      target: normalizedTarget,
      isDefault: false,
      createdAt: Date.now(),
    };

    set((state) => ({
      profiles: [...state.profiles, newProfile],
      activeProfileId: newProfile.id,
    }));
    scheduleSave(get(), true);
  },

  deleteProfile: (id: string) => {
    const state = get();
    const target = state.profiles.find((p) => p.id === id);
    if (!target || target.isDefault) return;

    const remaining = state.profiles.filter((p) => p.id !== id);
    const nextActiveId =
      state.activeProfileId === id ? remaining[0]?.id ?? DEFAULT_PROFILES[0].id : state.activeProfileId;

    set({
      profiles: remaining,
      activeProfileId: nextActiveId,
    });
    scheduleSave(get(), true);
  },

  setSoundEnabled: (enabled: boolean) => {
    set({ soundEnabled: enabled });
    scheduleSave(get(), true);
  },

  setTargetSoundEnabled: (enabled: boolean) => {
    set({ targetSoundEnabled: enabled });
    scheduleSave(get(), true);
  },

  setHotkeyEnabled: (enabled: boolean) => {
    set({ hotkeyEnabled: enabled });
    scheduleSave(get(), true);
  },

  setIsMiniMode: (mini: boolean) => {
    set({ isMiniMode: mini });
  },
}));
