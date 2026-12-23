import { useMemo, useRef, useState, type ChangeEvent } from "react";
import {
  Bell,
  BellOff,
  Check,
  ChevronDown,
  Clock,
  MapPin,
  Minus,
  Moon,
  Music,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Square,
  Upload,
  Volume2,
  X,
} from "lucide-react";
import {
  getCityById,
  normalizeTurkishSearch,
  TURKISH_CITIES,
} from "../data/turkishCities";
import {
  PRAYER_LIST,
  REMINDER_OPTIONS,
  type NextPrayerInfo,
  type PrayerAlertMode,
} from "../types/prayer";
import { applyOffsetToTimeString } from "../utils/prayerService";
import { usePrayerStore } from "../store/usePrayerStore";
import { useT } from "../store/useLanguageStore";
import { dispatchWindowsNotification } from "../hooks/usePrayerTimes";
import { playPrayerReminderChime } from "../utils/audio";

interface PrayerPanelProps {
  open: boolean;
  nextPrayer: NextPrayerInfo | null;
  onClose: () => void;
}

export function PrayerPanel({ open, nextPrayer, onClose }: PrayerPanelProps) {
  const t = useT();

  const cityId = usePrayerStore((s) => s.cityId);
  const enabled = usePrayerStore((s) => s.enabled);
  const alertMode = usePrayerStore((s) => s.alertMode);
  const ezanVolume = usePrayerStore((s) => s.ezanVolume);
  const reminderMinutes = usePrayerStore((s) => s.reminderMinutes);
  const enabledPrayers = usePrayerStore((s) => s.enabledPrayers);
  const minuteOffset = usePrayerStore((s) => s.minuteOffset);
  const timings = usePrayerStore((s) => s.timings);
  const isLoading = usePrayerStore((s) => s.isLoading);
  const error = usePrayerStore((s) => s.error);
  const isEzanPlaying = usePrayerStore((s) => s.isEzanPlaying);
  const customAudioName = usePrayerStore((s) => s.customAudioName);

  const setCity = usePrayerStore((s) => s.setCity);
  const refreshTimings = usePrayerStore((s) => s.refreshTimings);
  const setEnabled = usePrayerStore((s) => s.setEnabled);
  const setAlertMode = usePrayerStore((s) => s.setAlertMode);
  const setEzanVolume = usePrayerStore((s) => s.setEzanVolume);
  const setReminderMinutes = usePrayerStore((s) => s.setReminderMinutes);
  const togglePrayerEnabled = usePrayerStore((s) => s.togglePrayerEnabled);
  const setMinuteOffset = usePrayerStore((s) => s.setMinuteOffset);
  const playEzan = usePrayerStore((s) => s.playEzan);
  const stopEzan = usePrayerStore((s) => s.stopEzan);
  const uploadCustomEzan = usePrayerStore((s) => s.uploadCustomEzan);
  const resetCustomEzan = usePrayerStore((s) => s.resetCustomEzan);

  const [tab, setTab] = useState<"times" | "settings">("times");
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [testNotice, setTestNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentCity = getCityById(cityId);

  const alertModeOptions: Array<{
    id: PrayerAlertMode;
    label: string;
    desc: string;
  }> = [
    { id: "notification", label: t.modeNotification, desc: t.modeNotificationDesc },
    { id: "chime", label: t.modeChime, desc: t.modeChimeDesc },
    { id: "ezan", label: t.modeEzan, desc: t.modeEzanDesc },
  ];

  const filteredCities = useMemo(() => {
    const q = normalizeTurkishSearch(searchQuery);
    if (!q) return TURKISH_CITIES;
    return TURKISH_CITIES.filter(
      (c) =>
        normalizeTurkishSearch(c.name).includes(q) ||
        normalizeTurkishSearch(c.apiName).includes(q) ||
        String(c.plate).padStart(2, "0") === q.padStart(2, "0"),
    );
  }, [searchQuery]);

  if (!open) return null;

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      await uploadCustomEzan(file);
      setTestNotice(t.customAudioLoaded(file.name));
      setTimeout(() => setTestNotice(null), 3000);
    } catch {
      setTestNotice(t.customAudioError);
      setTimeout(() => setTestNotice(null), 3000);
    }
  };

  const handleTestAlert = async () => {
    const modeLabel =
      alertMode === "ezan"
        ? t.modeEzan
        : alertMode === "chime"
          ? t.modeChime
          : t.modeNotification;

    const sent = await dispatchWindowsNotification(
      t.notifTestTitle,
      t.notifTestBody(currentCity.name, modeLabel),
    );

    if (alertMode === "chime") {
      playPrayerReminderChime();
    } else if (alertMode === "ezan") {
      void playEzan(t.previewEzanBanner);
    }

    setTestNotice(sent ? t.testSentOk : t.testPermError);
    setTimeout(() => setTestNotice(null), 3500);
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/65 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-[90vh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-zinc-800 bg-zinc-950/98 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
              <Moon className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">{t.prayerTitle}</h2>
              <p className="text-[10px] text-zinc-500">{t.prayerMethod}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-4 pt-3">
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-1">
            <button
              type="button"
              onClick={() => setTab("times")}
              className={`cursor-pointer rounded-lg py-1.5 text-xs font-medium transition-colors ${
                tab === "times"
                  ? "bg-zinc-800 text-emerald-300 shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {t.tabTimes(currentCity.name)}
            </button>
            <button
              type="button"
              onClick={() => setTab("settings")}
              className={`cursor-pointer rounded-lg py-1.5 text-xs font-medium transition-colors ${
                tab === "settings"
                  ? "bg-zinc-800 text-emerald-300 shadow-xs"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {t.tabSettings}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="custom-scroll flex-1 overflow-y-auto px-4 py-3">
          {tab === "times" ? (
            <div className="space-y-3">
              {/* City Picker + Refresh */}
              <div className="relative">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCityPickerOpen((v) => !v)}
                    className="flex flex-1 cursor-pointer items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/70 px-3 py-2 text-xs text-zinc-100 transition-colors hover:border-emerald-500/40"
                  >
                    <span className="flex items-center gap-2">
                      <MapPin className="h-3.5 w-3.5 text-emerald-400" />
                      <span className="font-medium">{currentCity.name}</span>
                      <span className="text-[10px] text-zinc-500 tabular-nums">
                        ({String(currentCity.plate).padStart(2, "0")})
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 text-zinc-500 transition-transform ${
                        cityPickerOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => void refreshTimings(true)}
                    disabled={isLoading}
                    title={t.refreshTimes}
                    aria-label={t.refreshTimes}
                    className="flex h-[34px] w-[34px] shrink-0 cursor-pointer items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/70 text-zinc-400 transition-colors hover:border-emerald-500/40 hover:text-emerald-300 disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
                  </button>
                </div>

                {cityPickerOpen && (
                  <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-900 p-2 shadow-xl">
                    <div className="relative mb-2">
                      <Search className="pointer-events-none absolute top-1/2 start-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                      <input
                        type="text"
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.searchCityPlaceholder}
                        className="w-full rounded-lg border border-zinc-700/80 bg-zinc-950 py-1.5 pe-2.5 ps-8 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500/60 focus:outline-none"
                      />
                    </div>
                    <div className="custom-scroll max-h-44 space-y-0.5 overflow-y-auto pe-0.5">
                      {filteredCities.length === 0 ? (
                        <div className="py-3 text-center text-xs text-zinc-500">
                          {t.cityNotFound}
                        </div>
                      ) : (
                        filteredCities.map((city) => {
                          const selected = city.id === cityId;
                          return (
                            <button
                              key={city.id}
                              type="button"
                              onClick={() => {
                                setCityPickerOpen(false);
                                setSearchQuery("");
                                void setCity(city.id);
                              }}
                              className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                                selected
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : "text-zinc-300 hover:bg-zinc-800"
                              }`}
                            >
                              <span>
                                <span className="me-2 font-mono text-[10px] text-zinc-500">
                                  {String(city.plate).padStart(2, "0")}
                                </span>
                                {city.name}
                              </span>
                              {selected && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Next prayer countdown hero */}
              {nextPrayer && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-[0.12em] text-emerald-300/80">
                      {nextPrayer.isTomorrow ? t.nextPrayerTomorrow : t.nextPrayerToday}
                    </div>
                    <div className="text-sm font-semibold text-zinc-50">
                      {t.prayers[nextPrayer.key]}{" "}
                      <span className="font-normal text-emerald-300 tabular-nums">
                        ({nextPrayer.time})
                      </span>
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="text-[10px] text-zinc-400">{t.remainingLabel}</div>
                    <div
                      dir="ltr"
                      className="font-mono text-base font-semibold tracking-tight text-emerald-300 tabular-nums"
                    >
                      {nextPrayer.countdownText}
                    </div>
                  </div>
                </div>
              )}

              {/* Error state */}
              {error && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-200">
                  {error}
                </div>
              )}

              {/* Daily timetable */}
              {timings ? (
                <div className="space-y-1.5">
                  {PRAYER_LIST.map((meta) => {
                    const isNext =
                      nextPrayer?.key === meta.key && !nextPrayer.isTomorrow;
                    const displayTime = applyOffsetToTimeString(
                      timings.timings[meta.key],
                      minuteOffset,
                    );
                    const isNotifOn = enabledPrayers[meta.key];
                    const prayerLabel = t.prayers[meta.key];

                    return (
                      <div
                        key={meta.key}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 transition-colors ${
                          isNext
                            ? "border-emerald-500/45 bg-emerald-500/10"
                            : "border-zinc-800/80 bg-zinc-900/45"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              isNext
                                ? "bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.85)]"
                                : "bg-zinc-700"
                            }`}
                          />
                          <span
                            className={`text-xs font-medium ${
                              isNext ? "text-emerald-200" : "text-zinc-200"
                            }`}
                          >
                            {prayerLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span
                            dir="ltr"
                            className={`font-mono text-sm font-semibold tabular-nums ${
                              isNext ? "text-emerald-300" : "text-zinc-100"
                            }`}
                          >
                            {displayTime}
                          </span>
                          <button
                            type="button"
                            onClick={() => togglePrayerEnabled(meta.key)}
                            title={prayerLabel}
                            aria-label={prayerLabel}
                            className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors ${
                              isNotifOn && enabled
                                ? "bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
                                : "bg-zinc-800/70 text-zinc-500 hover:text-zinc-300"
                            }`}
                          >
                            {isNotifOn && enabled ? (
                              <Bell className="h-3 w-3" />
                            ) : (
                              <BellOff className="h-3 w-3" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex items-center justify-between px-1 pt-1 text-[10px] text-zinc-500">
                    <span dir="ltr">{t.dateLabel(timings.date)}</span>
                    <span>
                      {minuteOffset !== 0
                        ? t.offsetLabel(minuteOffset > 0 ? `+${minuteOffset}` : String(minuteOffset))
                        : t.offlineCacheActive}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 py-8 text-xs text-zinc-400">
                  <Clock className="h-5 w-5 animate-pulse text-emerald-400/70" />
                  <span>{isLoading ? t.loadingTimes : t.noTimesYet}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {/* Master toggle */}
              <div className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
                <div>
                  <div className="text-xs font-medium text-zinc-100">
                    {t.prayerAlertsTitle}
                  </div>
                  <div className="text-[11px] text-zinc-500">
                    {t.prayerAlertsDesc}
                  </div>
                </div>
                <button
                  type="button"
                  dir="ltr"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => setEnabled(!enabled)}
                  className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors ${
                    enabled ? "bg-emerald-500" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${
                      enabled ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>

              {/* Alert Mode 3-way selector */}
              <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3">
                <div className="mb-2 text-xs font-medium text-zinc-100">
                  {t.alertModeTitle}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {alertModeOptions.map((opt) => {
                    const active = alertMode === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setAlertMode(opt.id)}
                        className={`cursor-pointer rounded-lg border px-2 py-2 text-center text-[11px] font-medium transition-colors ${
                          active
                            ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                            : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[10px] text-zinc-500">
                  {alertModeOptions.find((o) => o.id === alertMode)?.desc}
                </p>
              </div>

              {/* Ezan Sound Controls */}
              {alertMode === "ezan" && (
                <div className="space-y-2.5 rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-100">
                      <Volume2 className="h-3.5 w-3.5 text-emerald-400" />
                      <span>{t.ezanVolumeLabel}</span>
                    </div>
                    <span dir="ltr" className="font-mono text-[11px] text-zinc-400 tabular-nums">
                      {Math.round(ezanVolume * 100)}%
                    </span>
                  </div>

                  <input
                    type="range"
                    dir="ltr"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={ezanVolume}
                    onChange={(e) => setEzanVolume(Number.parseFloat(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-zinc-800 accent-emerald-500"
                  />

                  {/* Audio source */}
                  <div className="flex items-center justify-between rounded-lg border border-zinc-800/80 bg-zinc-950/70 px-2.5 py-2">
                    <div className="flex min-w-0 items-center gap-2 pe-2">
                      <Music className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span className="truncate text-[11px] text-zinc-300">
                        {customAudioName ?? t.defaultEzanLabel}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="audio/*"
                        onChange={(e) => void handleFileChange(e)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title={t.selectAudioTitle}
                        className="flex cursor-pointer items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[10px] font-medium text-zinc-200 hover:bg-zinc-700"
                      >
                        <Upload className="h-3 w-3" />
                        {t.selectAudio}
                      </button>
                      {customAudioName && (
                        <button
                          type="button"
                          onClick={() => void resetCustomEzan()}
                          title={t.resetAudioTitle}
                          className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Preview / Stop button */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isEzanPlaying) {
                        stopEzan();
                      } else {
                        void playEzan(t.previewEzanBanner);
                      }
                    }}
                    className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors ${
                      isEzanPlaying
                        ? "bg-red-500/20 text-red-300 ring-1 ring-red-500/40 hover:bg-red-500/30"
                        : "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/35 hover:bg-emerald-500/25"
                    }`}
                  >
                    {isEzanPlaying ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        {t.stopEzanBtn}
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        {t.previewEzan}
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Pre-prayer reminder chips */}
              <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3">
                <div className="mb-2 text-xs font-medium text-zinc-100">
                  {t.reminderTitle}
                </div>
                <div className="grid grid-cols-5 gap-1">
                  {REMINDER_OPTIONS.map((opt) => {
                    const active = reminderMinutes === opt.value;
                    const label =
                      opt.value === 0 ? t.reminderOff : t.reminderMinutesUnit(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setReminderMinutes(opt.value)}
                        className={`cursor-pointer rounded-md py-1.5 text-[10px] font-medium transition-colors ${
                          active
                            ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/45"
                            : "bg-zinc-950/70 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1.5 text-[10px] text-zinc-500">{t.reminderDesc}</p>
              </div>

              {/* Minute offset adjustment */}
              <div className="flex items-center justify-between rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
                <div>
                  <div className="text-xs font-medium text-zinc-100">{t.offsetTitle}</div>
                  <div className="text-[10px] text-zinc-500">{t.offsetDesc}</div>
                </div>
                <div dir="ltr" className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMinuteOffset(minuteOffset - 1)}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-10 text-center font-mono text-xs font-semibold text-zinc-200 tabular-nums">
                    {minuteOffset > 0 ? `+${minuteOffset}` : minuteOffset}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMinuteOffset(minuteOffset + 1)}
                    className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Test notification button */}
              <button
                type="button"
                onClick={() => void handleTestAlert()}
                className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-700/90 bg-zinc-900 py-2 text-xs font-medium text-zinc-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
              >
                <Bell className="h-3.5 w-3.5" />
                {t.testAlertBtn}
              </button>

              {testNotice && (
                <p className="text-center text-[11px] text-emerald-300/90">{testNotice}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
