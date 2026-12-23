import { useEffect, useState } from "react";
import { GripHorizontal, Maximize2, Plus } from "lucide-react";
import type { DhikrProfile } from "../types/dhikr";
import { getProfileDisplayName } from "../i18n/translations";
import { useT } from "../store/useLanguageStore";

interface MiniWidgetBarProps {
  profile: DhikrProfile;
  lastIncrementAt: number;
  onIncrement: () => void;
  onExitMiniMode: () => void;
}

export function MiniWidgetBar({
  profile,
  lastIncrementAt,
  onIncrement,
  onExitMiniMode,
}: MiniWidgetBarProps) {
  const t = useT();
  const [bumpKey, setBumpKey] = useState(0);
  const displayName = getProfileDisplayName(profile, t);

  useEffect(() => {
    if (lastIncrementAt > 0) {
      setBumpKey((k) => k + 1);
    }
  }, [lastIncrementAt]);

  const hasTarget = profile.target !== null && profile.target > 0;
  const isTargetReached = hasTarget && profile.count >= (profile.target ?? 0);
  const progressPct = hasTarget
    ? Math.min(100, (profile.count / (profile.target ?? 1)) * 100)
    : 0;

  return (
    <div className="relative flex h-screen w-screen flex-col overflow-hidden border border-zinc-800/90 bg-zinc-950 text-zinc-100">
      {/* Draggable header bar */}
      <div
        data-tauri-drag-region
        className="flex h-8 shrink-0 cursor-move items-center justify-between border-b border-zinc-800/70 bg-zinc-900/75 px-2"
      >
        <div
          data-tauri-drag-region
          className="flex min-w-0 flex-1 items-center gap-1.5 pr-1"
        >
          <GripHorizontal
            className="pointer-events-none h-3.5 w-3.5 shrink-0 text-zinc-500"
          />
          <span
            data-tauri-drag-region
            className="pointer-events-none truncate text-[11px] font-medium text-zinc-200"
          >
            {displayName}
          </span>
        </div>

        <button
          type="button"
          onClick={onExitMiniMode}
          title={t.exitMiniMode}
          aria-label={t.exitMiniMode}
          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
        >
          <Maximize2 className="h-3 w-3" />
        </button>
      </div>

      {/* Counter & +1 action */}
      <div className="flex flex-1 items-center justify-between gap-2 px-3">
        <div className="flex min-w-0 items-baseline gap-1">
          <span
            key={bumpKey}
            className={`animate-mini-bump font-semibold leading-none tracking-tight tabular-nums ${
              profile.count >= 10000
                ? "text-2xl"
                : "text-[34px]"
            } ${isTargetReached ? "text-emerald-400" : "text-zinc-50"}`}
          >
            {profile.count}
          </span>
          {hasTarget && (
            <span className="text-[11px] font-medium text-zinc-500 tabular-nums">
              /{profile.target}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onIncrement}
          aria-label={t.tapToCount}
          className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-xl bg-emerald-500 px-3.5 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all hover:bg-emerald-400 active:scale-95"
        >
          <Plus className="h-4 w-4" strokeWidth={2.75} />
          <span>1</span>
        </button>
      </div>

      {/* Thin bottom progress bar when target is defined */}
      {hasTarget && (
        <div className="h-[3px] w-full bg-zinc-900">
          <div
            className={`h-full transition-all duration-300 ${
              isTargetReached ? "bg-emerald-300" : "bg-emerald-500"
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </div>
  );
}
