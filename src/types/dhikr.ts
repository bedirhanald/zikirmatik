export interface DhikrProfile {
  id: string;
  name: string;
  count: number;
  target: number | null;
  isDefault: boolean;
  createdAt: number;
}

export interface DailyHistoryEntry {
  total: number;
  byProfile: Record<string, number>;
}

export type DhikrHistoryMap = Record<string, DailyHistoryEntry>;

export interface PersistedDhikrData {
  profiles: DhikrProfile[];
  activeProfileId: string;
  dailyTotal: number;
  dailyDate: string;
  history: DhikrHistoryMap;
  soundEnabled: boolean;
  targetSoundEnabled: boolean;
  hotkeyEnabled: boolean;
  hotkey: string;
}

export const DEFAULT_HOTKEY = "CommandOrControl+Alt+Z";
export const DEFAULT_HOTKEY_LABEL = "Ctrl+Alt+Z";

export const DEFAULT_PROFILES: DhikrProfile[] = [
  {
    id: "subhanallah",
    name: "Sübhanallah",
    count: 0,
    target: 33,
    isDefault: true,
    createdAt: 0,
  },
  {
    id: "elhamdulillah",
    name: "Elhamdülillah",
    count: 0,
    target: 33,
    isDefault: true,
    createdAt: 1,
  },
  {
    id: "allahuekber",
    name: "Allahu Ekber",
    count: 0,
    target: 33,
    isDefault: true,
    createdAt: 2,
  },
  {
    id: "serbest",
    name: "Serbest Zikir",
    count: 0,
    target: null,
    isDefault: true,
    createdAt: 3,
  },
];

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
