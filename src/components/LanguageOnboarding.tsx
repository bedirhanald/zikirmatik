import { useState } from "react";
import { ArrowRight, Check, Globe } from "lucide-react";
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  type AppLanguage,
} from "../i18n/translations";

interface LanguageOnboardingProps {
  initialLanguage: AppLanguage;
  onConfirm: (lang: AppLanguage) => void;
}

export function LanguageOnboarding({
  initialLanguage,
  onConfirm,
}: LanguageOnboardingProps) {
  const [selected, setSelected] = useState<AppLanguage>(initialLanguage);
  const t = TRANSLATIONS[selected];
  const isRtl = selected === "ar";

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="relative flex h-screen w-screen flex-col overflow-hidden bg-zinc-950 px-6 py-8 text-zinc-100"
    >
      {/* Top atmospheric emerald glow */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.16),transparent_70%)]" />

      {/* Brand header */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/35 bg-emerald-500/12 shadow-[0_0_32px_rgba(16,185,129,0.18)]">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border-[3px] border-emerald-400">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-300" />
          </div>
        </div>

        <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
          {t.onboardingTitle}
        </h1>
        <p className="mt-1.5 text-center text-xs text-zinc-400">
          {t.onboardingSubtitle}
        </p>

        {/* Language selection cards */}
        <div className="mt-7 w-full space-y-2.5">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = selected === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => setSelected(opt.code)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-start transition-all ${
                  active
                    ? "border-emerald-500/60 bg-emerald-500/12 shadow-[0_0_18px_rgba(16,185,129,0.12)]"
                    : "border-zinc-800/90 bg-zinc-900/55 hover:border-zinc-700 hover:bg-zinc-900"
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold tracking-wider ${
                      active
                        ? "bg-emerald-500 text-zinc-950"
                        : "bg-zinc-800 text-zinc-300"
                    }`}
                  >
                    {opt.badge}
                  </span>
                  <div>
                    <div
                      className={`text-sm font-semibold ${
                        active ? "text-emerald-200" : "text-zinc-100"
                      }`}
                    >
                      {opt.nativeName}
                    </div>
                    <div className="text-[11px] text-zinc-500">{opt.subtitle}</div>
                  </div>
                </div>

                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                    active
                      ? "border-emerald-400 bg-emerald-500 text-zinc-950"
                      : "border-zinc-700 bg-transparent"
                  }`}
                >
                  {active && <Check className="h-3 w-3" strokeWidth={3} />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Continue action */}
      <div className="relative z-10 space-y-3 pt-4">
        <button
          type="button"
          onClick={() => onConfirm(selected)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-[0.98]"
        >
          <span>{t.onboardingContinue}</span>
          <ArrowRight className={`h-4 w-4 ${isRtl ? "rotate-180" : ""}`} />
        </button>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-zinc-500">
          <Globe className="h-3.5 w-3.5" />
          <span>{t.onboardingHint}</span>
        </div>
      </div>
    </div>
  );
}
