import { useState } from "react";
import { Bell, Globe, Keyboard, Layers, RotateCcw, Volume2, X } from "lucide-react";
import { DEFAULT_HOTKEY_LABEL } from "../types/dhikr";
import { LANGUAGE_OPTIONS } from "../i18n/translations";
import { useLanguageStore, useT } from "../store/useLanguageStore";

interface SettingsModalProps {
  open: boolean;
  soundEnabled: boolean;
  targetSoundEnabled: boolean;
  hotkeyEnabled: boolean;
  hotkeyActive: boolean;
  hotkeyError: string | null;
  dailyTotal: number;
  onToggleSound: (enabled: boolean) => void;
  onToggleTargetSound: (enabled: boolean) => void;
  onToggleHotkey: (enabled: boolean) => void;
  onResetDaily: () => void;
  onClose: () => void;
}

interface SwitchProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}

function ToggleSwitch({ checked, onChange, label }: SwitchProps) {
  return (
    <button
      type="button"
      dir="ltr"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${
        checked ? "bg-emerald-500" : "bg-zinc-700"
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
          checked ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
  );
}

export function SettingsModal({
  open,
  soundEnabled,
  targetSoundEnabled,
  hotkeyEnabled,
  hotkeyActive,
  hotkeyError,
  dailyTotal,
  onToggleSound,
  onToggleTargetSound,
  onToggleHotkey,
  onResetDaily,
  onClose,
}: SettingsModalProps) {
  const [confirmDailyReset, setConfirmDailyReset] = useState(false);
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const closeToTray = useLanguageStore((s) => s.closeToTray);
  const setCloseToTray = useLanguageStore((s) => s.setCloseToTray);
  const t = useT();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={() => {
        setConfirmDailyReset(false);
        onClose();
      }}
    >
      <div
        className="w-full max-w-[348px] rounded-2xl border border-zinc-800 bg-zinc-950/98 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-100">{t.settingsTitle}</h2>
          <button
            type="button"
            onClick={() => {
              setConfirmDailyReset(false);
              onClose();
            }}
            aria-label={t.close}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="custom-scroll max-h-[78vh] space-y-2.5 overflow-y-auto p-4">
          {/* Language selector */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3">
            <div className="mb-2 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-zinc-800 text-emerald-400">
                <Globe className="h-3.5 w-3.5" />
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-100">{t.languageLabel}</div>
                <div className="text-[10px] text-zinc-500">{t.languageDesc}</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    className={`cursor-pointer rounded-lg border px-2 py-1.5 text-center text-[11px] font-medium transition-colors ${
                      active
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                        : "border-zinc-800 bg-zinc-950/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    {opt.nativeName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mechanical click sound */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-emerald-400">
                <Volume2 className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-100">{t.clickSoundTitle}</div>
                <div className="text-[11px] text-zinc-500">{t.clickSoundDesc}</div>
              </div>
            </div>
            <ToggleSwitch
              checked={soundEnabled}
              onChange={onToggleSound}
              label={t.clickSoundTitle}
            />
          </div>

          {/* Target completion chime */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-emerald-400">
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-100">{t.targetChimeTitle}</div>
                <div className="text-[11px] text-zinc-500">{t.targetChimeDesc}</div>
              </div>
            </div>
            <ToggleSwitch
              checked={targetSoundEnabled}
              onChange={onToggleTargetSound}
              label={t.targetChimeTitle}
            />
          </div>

          {/* Global shortcut */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-emerald-400">
                  <Keyboard className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-100">
                    <span>{t.hotkeyTitle}</span>
                    <kbd
                      dir="ltr"
                      className="rounded border border-zinc-700 bg-zinc-950 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300"
                    >
                      {DEFAULT_HOTKEY_LABEL}
                    </kbd>
                  </div>
                  <div className="text-[11px] text-zinc-500">{t.hotkeyDesc}</div>
                </div>
              </div>
              <ToggleSwitch
                checked={hotkeyEnabled}
                onChange={onToggleHotkey}
                label={t.hotkeyTitle}
              />
            </div>

            {hotkeyEnabled && (
              <div className="mt-2 flex items-center gap-1.5 text-[11px]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    hotkeyActive ? "bg-emerald-400" : hotkeyError ? "bg-amber-400" : "bg-zinc-500"
                  }`}
                />
                <span className={hotkeyError ? "text-amber-300/90" : "text-zinc-400"}>
                  {hotkeyActive ? t.hotkeyActive : hotkeyError ? t.hotkeyError : t.hotkeyPreparing}
                </span>
              </div>
            )}
          </div>

          {/* Run in background / close to tray */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 text-emerald-400">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-medium text-zinc-100">
                    {t.runInBackgroundTitle}
                  </div>
                  <div className="text-[11px] text-zinc-500">{t.runInBackgroundDesc}</div>
                </div>
              </div>
              <ToggleSwitch
                checked={closeToTray}
                onChange={setCloseToTray}
                label={t.runInBackgroundTitle}
              />
            </div>

            {!closeToTray && (
              <p className="mt-2 text-[10px] leading-relaxed text-amber-300/85">
                {t.runInBackgroundOffNote}
              </p>
            )}
          </div>

          {/* Daily counter reset */}
          <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/50 px-3 py-2.5">
            <div>
              <div className="text-xs font-medium text-zinc-100">{t.dailyTotalTitle}</div>
              <div className="text-[11px] text-zinc-500 tabular-nums">
                {t.dailyTotalCount(dailyTotal)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!confirmDailyReset) {
                  setConfirmDailyReset(true);
                  return;
                }
                onResetDaily();
                setConfirmDailyReset(false);
              }}
              onBlur={() => setConfirmDailyReset(false)}
              disabled={dailyTotal === 0}
              className={`flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                confirmDailyReset
                  ? "bg-red-500/20 text-red-300 ring-1 ring-red-500/40"
                  : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
              }`}
            >
              <RotateCcw className="h-3 w-3" />
              {confirmDailyReset ? t.resetBtnConfirm : t.resetBtn}
            </button>
          </div>

          {/* Tray tip */}
          <p className="px-1 text-center text-[11px] leading-relaxed text-zinc-500">
            {closeToTray ? (
              <>
                {t.trayTipPrefix} <span className="text-zinc-300">{t.trayTipQuit}</span>{" "}
                {t.trayTipSuffix}
              </>
            ) : (
              t.trayTipClosedExit
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
