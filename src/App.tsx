import { useCallback, useEffect, useState } from "react";
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window";
import {
  BarChart3,
  ChevronDown,
  Minimize2,
  Moon,
  RotateCcw,
  Settings,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useDhikrStore } from "./store/useDhikrStore";
import { usePrayerStore } from "./store/usePrayerStore";
import { useLanguageStore, useT } from "./store/useLanguageStore";
import { useGlobalHotkey } from "./hooks/useGlobalHotkey";
import { usePrayerTimes } from "./hooks/usePrayerTimes";
import { CounterRing } from "./components/CounterRing";
import { MiniWidgetBar } from "./components/MiniWidgetBar";
import { ProfileDrawer } from "./components/ProfileDrawer";
import { PrayerPanel } from "./components/PrayerPanel";
import { SettingsModal } from "./components/SettingsModal";
import { StatsModal } from "./components/StatsModal";
import { LanguageOnboarding } from "./components/LanguageOnboarding";
import { DEFAULT_HOTKEY_LABEL, DEFAULT_PROFILES } from "./types/dhikr";
import { getProfileDisplayName } from "./i18n/translations";
import { getCityById } from "./data/turkishCities";

const NORMAL_SIZE = new LogicalSize(400, 580);
const MINI_SIZE = new LogicalSize(220, 110);

export function App() {
  const language = useLanguageStore((s) => s.language);
  const hasSelectedLanguage = useLanguageStore((s) => s.hasSelectedLanguage);
  const isLanguageHydrated = useLanguageStore((s) => s.isHydrated);
  const loadLanguage = useLanguageStore((s) => s.loadLanguage);
  const completeOnboarding = useLanguageStore((s) => s.completeOnboarding);
  const t = useT();

  const profiles = useDhikrStore((s) => s.profiles);
  const activeProfileId = useDhikrStore((s) => s.activeProfileId);
  const dailyTotal = useDhikrStore((s) => s.dailyTotal);
  const history = useDhikrStore((s) => s.history);
  const soundEnabled = useDhikrStore((s) => s.soundEnabled);
  const targetSoundEnabled = useDhikrStore((s) => s.targetSoundEnabled);
  const hotkeyEnabled = useDhikrStore((s) => s.hotkeyEnabled);
  const isMiniMode = useDhikrStore((s) => s.isMiniMode);
  const lastIncrementAt = useDhikrStore((s) => s.lastIncrementAt);
  const targetJustReachedAt = useDhikrStore((s) => s.targetJustReachedAt);

  const loadFromStore = useDhikrStore((s) => s.loadFromStore);
  const incrementActive = useDhikrStore((s) => s.incrementActive);
  const resetActive = useDhikrStore((s) => s.resetActive);
  const resetDaily = useDhikrStore((s) => s.resetDaily);
  const selectProfile = useDhikrStore((s) => s.selectProfile);
  const addProfile = useDhikrStore((s) => s.addProfile);
  const deleteProfile = useDhikrStore((s) => s.deleteProfile);
  const setSoundEnabled = useDhikrStore((s) => s.setSoundEnabled);
  const setTargetSoundEnabled = useDhikrStore((s) => s.setTargetSoundEnabled);
  const setHotkeyEnabled = useDhikrStore((s) => s.setHotkeyEnabled);
  const setIsMiniMode = useDhikrStore((s) => s.setIsMiniMode);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [prayerOpen, setPrayerOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const hotkeyStatus = useGlobalHotkey();
  const nextPrayer = usePrayerTimes();

  const cityId = usePrayerStore((s) => s.cityId);
  const isEzanPlaying = usePrayerStore((s) => s.isEzanPlaying);
  const activeBannerText = usePrayerStore((s) => s.activeBannerText);
  const stopEzan = usePrayerStore((s) => s.stopEzan);
  const prayerEnabled = usePrayerStore((s) => s.enabled);
  const alertMode = usePrayerStore((s) => s.alertMode);
  const currentCityName = getCityById(cityId).name;

  const activeProfile =
    profiles.find((p) => p.id === activeProfileId) ?? profiles[0] ?? DEFAULT_PROFILES[0];
  const activeProfileName = getProfileDisplayName(activeProfile, t);

  useEffect(() => {
    void loadLanguage();
    void loadFromStore();
  }, [loadLanguage, loadFromStore]);

  // Keyboard support (Space / Enter) when main window is focused and no modal/input is open
  useEffect(() => {
    if (
      !hasSelectedLanguage ||
      isMiniMode ||
      drawerOpen ||
      prayerOpen ||
      statsOpen ||
      settingsOpen
    ) {
      return;
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "BUTTON" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        incrementActive();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    hasSelectedLanguage,
    isMiniMode,
    drawerOpen,
    prayerOpen,
    statsOpen,
    settingsOpen,
    incrementActive,
  ]);

  const enterMiniMode = useCallback(async () => {
    setDrawerOpen(false);
    setPrayerOpen(false);
    setStatsOpen(false);
    setSettingsOpen(false);
    setIsMiniMode(true);
    try {
      const appWindow = getCurrentWindow();
      await appWindow.setDecorations(false);
      await appWindow.setAlwaysOnTop(true);
      await appWindow.setSize(MINI_SIZE);
    } catch (err) {
      console.warn("Mini moda geçilemedi:", err);
    }
  }, [setIsMiniMode]);

  const exitMiniMode = useCallback(async () => {
    setIsMiniMode(false);
    try {
      const appWindow = getCurrentWindow();
      await appWindow.setDecorations(true);
      await appWindow.setAlwaysOnTop(false);
      await appWindow.setSize(NORMAL_SIZE);
      await appWindow.setFocus();
    } catch (err) {
      console.warn("Normal moda dönülemedi:", err);
    }
  }, [setIsMiniMode]);

  const handleResetClick = () => {
    if (activeProfile.count === 0) return;
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetActive();
    setConfirmReset(false);
  };

  // Show blank calm frame briefly while checking stored language preference
  if (!isLanguageHydrated) {
    return <div className="h-screen w-screen bg-zinc-950" />;
  }

  // First-launch language selection screen
  if (!hasSelectedLanguage) {
    return (
      <LanguageOnboarding
        initialLanguage={language}
        onConfirm={(selectedLang) => completeOnboarding(selectedLang)}
      />
    );
  }

  if (isMiniMode) {
    return (
      <MiniWidgetBar
        profile={activeProfile}
        lastIncrementAt={lastIncrementAt}
        onIncrement={incrementActive}
        onExitMiniMode={() => void exitMiniMode()}
      />
    );
  }

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden bg-zinc-950 text-zinc-100">
      {/* Subtle top emerald atmospheric gradient */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.11),transparent_70%)]" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 pt-3.5 pb-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/12">
            <div className="h-3 w-3 rounded-full border-2 border-emerald-400" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-100">
            {t.appName}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? t.muteSound : t.unmuteSound}
            aria-label={soundEnabled ? t.muteSound : t.unmuteSound}
            className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors ${
              soundEnabled
                ? "text-zinc-400 hover:bg-zinc-900 hover:text-emerald-400"
                : "text-zinc-600 hover:bg-zinc-900 hover:text-zinc-300"
            }`}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setStatsOpen(true)}
            title={t.statsTitle}
            aria-label={t.statsTitle}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-emerald-400"
          >
            <BarChart3 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => void enterMiniMode()}
            title={t.miniMode}
            aria-label={t.miniMode}
            className="flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800/90 bg-zinc-900/70 px-2.5 text-[11px] font-medium text-zinc-300 transition-colors hover:border-emerald-500/40 hover:bg-zinc-900 hover:text-emerald-300"
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>{t.miniMode}</span>
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={t.settings}
            aria-label={t.settings}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Active Ezan Playing Banner */}
      {isEzanPlaying && (
        <div className="relative z-20 mx-4 mb-1 flex items-center justify-between gap-2 rounded-xl border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 backdrop-blur-sm">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400" />
            <span className="truncate text-[11px] font-medium text-emerald-200">
              {activeBannerText ?? t.ezanPlayingDefault}
            </span>
          </div>
          <button
            type="button"
            onClick={stopEzan}
            className="flex shrink-0 cursor-pointer items-center gap-1 rounded-md bg-emerald-500/25 px-2 py-0.5 text-[10px] font-semibold text-emerald-100 hover:bg-red-500/30 hover:text-red-100"
          >
            <Square className="h-2.5 w-2.5 fill-current" />
            {t.ezanStop}
          </button>
        </div>
      )}

      {/* Active Dhikr Selector */}
      <div className="relative z-10 space-y-2 px-4 pt-1.5">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="group flex w-full cursor-pointer items-center justify-between rounded-xl border border-zinc-800/90 bg-zinc-900/55 px-3.5 py-2 text-start backdrop-blur-sm transition-all hover:border-emerald-500/35 hover:bg-zinc-900/80"
        >
          <div className="min-w-0">
            <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-500">
              {t.activeDhikr}
            </div>
            <div className="truncate text-sm font-semibold text-zinc-100 group-hover:text-emerald-200">
              {activeProfileName}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2 ps-2">
            <span className="rounded-md bg-zinc-800/90 px-2 py-0.5 text-[11px] font-medium text-zinc-300 tabular-nums">
              {activeProfile.target !== null
                ? `${t.targetPrefix} ${activeProfile.target}`
                : t.unlimited}
            </span>
            <ChevronDown className="h-4 w-4 text-zinc-500 transition-transform group-hover:text-emerald-400" />
          </div>
        </button>

        {/* Slim Prayer Time Countdown Strip */}
        <button
          type="button"
          onClick={() => setPrayerOpen(true)}
          className="group flex w-full cursor-pointer items-center justify-between rounded-lg border border-zinc-800/75 bg-zinc-900/35 px-3 py-1.5 text-start transition-colors hover:border-emerald-500/35 hover:bg-zinc-900/70"
        >
          <div className="flex min-w-0 items-center gap-2">
            <Moon className="h-3.5 w-3.5 shrink-0 text-emerald-400/90" />
            <span className="truncate text-[11px] font-medium text-zinc-300">
              {currentCityName}
              {nextPrayer ? (
                <>
                  <span className="mx-1.5 text-zinc-600">•</span>
                  <span className="text-zinc-200">{t.prayers[nextPrayer.key]}</span>
                  <span className="ms-1 text-zinc-500 tabular-nums">({nextPrayer.time})</span>
                </>
              ) : null}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5 ps-2">
            {nextPrayer ? (
              <span
                dir="ltr"
                className="font-mono text-[11px] font-semibold text-emerald-300 tabular-nums"
              >
                {nextPrayer.countdownText}
              </span>
            ) : (
              <span className="text-[10px] text-zinc-500">{t.prayerTimesShort}</span>
            )}
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                !prayerEnabled
                  ? "bg-zinc-600"
                  : alertMode === "ezan"
                    ? "bg-emerald-400"
                    : "bg-sky-400"
              }`}
            />
          </div>
        </button>
      </div>

      {/* Main Circular Counter Area */}
      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4">
        <CounterRing
          count={activeProfile.count}
          target={activeProfile.target}
          lastIncrementAt={lastIncrementAt}
          targetJustReachedAt={targetJustReachedAt}
          onIncrement={incrementActive}
        />

        {/* Secondary Reset button beneath ring */}
        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetClick}
            onBlur={() => setConfirmReset(false)}
            disabled={activeProfile.count === 0}
            className={`flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-35 ${
              confirmReset
                ? "border-red-500/40 bg-red-500/15 text-red-300"
                : "border-zinc-800/90 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200"
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{confirmReset ? t.resetConfirm : t.resetCounter}</span>
          </button>
        </div>
      </main>

      {/* Footer status strip */}
      <footer className="relative z-10 flex items-center justify-between border-t border-zinc-900 bg-zinc-950/90 px-4 py-3 text-xs">
        <button
          type="button"
          onClick={() => setStatsOpen(true)}
          title={t.statsTitle}
          className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-0.5 transition-colors hover:bg-zinc-900"
        >
          <span className="text-zinc-500">{t.today}</span>
          <span className="rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-300 tabular-nums">
            {dailyTotal}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="flex cursor-pointer items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-200"
          title={t.globalHotkeyTitle}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              hotkeyEnabled && hotkeyStatus.isActive
                ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]"
                : hotkeyEnabled && hotkeyStatus.error
                  ? "bg-amber-400"
                  : "bg-zinc-600"
            }`}
          />
          <span dir="ltr" className="font-mono text-[10px] tracking-tight">
            {DEFAULT_HOTKEY_LABEL}
          </span>
        </button>
      </footer>

      {/* Statistics Modal (Daily / Monthly / Yearly) */}
      <StatsModal
        open={statsOpen}
        history={history}
        profiles={profiles}
        onClose={() => setStatsOpen(false)}
      />

      {/* Prayer Times & Adhan Panel */}
      <PrayerPanel
        open={prayerOpen}
        nextPrayer={nextPrayer}
        onClose={() => setPrayerOpen(false)}
      />

      {/* Profile Selector / Creator Drawer */}
      <ProfileDrawer
        open={drawerOpen}
        profiles={profiles}
        activeProfileId={activeProfile.id}
        onSelect={selectProfile}
        onAdd={addProfile}
        onDelete={deleteProfile}
        onClose={() => setDrawerOpen(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        open={settingsOpen}
        soundEnabled={soundEnabled}
        targetSoundEnabled={targetSoundEnabled}
        hotkeyEnabled={hotkeyEnabled}
        hotkeyActive={hotkeyStatus.isActive}
        hotkeyError={hotkeyStatus.error}
        dailyTotal={dailyTotal}
        onToggleSound={setSoundEnabled}
        onToggleTargetSound={setTargetSoundEnabled}
        onToggleHotkey={setHotkeyEnabled}
        onResetDaily={resetDaily}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
