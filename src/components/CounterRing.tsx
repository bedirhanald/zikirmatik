import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useT } from "../store/useLanguageStore";

interface CounterRingProps {
  count: number;
  target: number | null;
  lastIncrementAt: number;
  targetJustReachedAt: number;
  onIncrement: () => void;
}

const SIZE = 232;
const STROKE = 11;
const RADIUS = (SIZE - STROKE * 2) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function CounterRing({
  count,
  target,
  lastIncrementAt,
  targetJustReachedAt,
  onIncrement,
}: CounterRingProps) {
  const t = useT();
  const [pulseKey, setPulseKey] = useState(0);
  const [bumpKey, setBumpKey] = useState(0);

  useEffect(() => {
    if (lastIncrementAt > 0) {
      setBumpKey((k) => k + 1);
    }
  }, [lastIncrementAt]);

  useEffect(() => {
    if (targetJustReachedAt > 0) {
      setPulseKey((k) => k + 1);
    }
  }, [targetJustReachedAt]);

  const hasTarget = target !== null && target > 0;
  const isTargetReached = hasTarget && count >= target;
  const cycleCount = hasTarget ? Math.floor(count / target) : 0;

  // For targeted dhikr: fill up to 100% (stays full at >= target).
  // For free/unlimited dhikr: serene rolling 33-step visual arc.
  const progress = hasTarget
    ? Math.min(1, count / target)
    : count === 0
      ? 0
      : (count % 33 || 33) / 33;

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  // Draw subtle tasbih bead tick marks when target <= 33
  const tickCount = hasTarget && target <= 33 ? target : !hasTarget ? 33 : 0;

  return (
    <div className="relative flex items-center justify-center">
      {/* Ambient background glow */}
      <div
        className={`pointer-events-none absolute h-52 w-52 rounded-full blur-3xl transition-all duration-700 ${
          isTargetReached
            ? "bg-emerald-500/25 scale-105"
            : progress > 0
              ? "bg-emerald-500/12"
              : "bg-emerald-500/6"
        }`}
      />

      {/* Target reached expanding pulse ring */}
      {pulseKey > 0 && (
        <div
          key={pulseKey}
          className="animate-target-pulse pointer-events-none absolute h-[222px] w-[222px] rounded-full border-2 border-emerald-400/75"
        />
      )}

      {/* Main interactive circular counter button */}
      <button
        type="button"
        onClick={onIncrement}
        aria-label={t.tapToCount}
        className="group relative flex h-[232px] w-[232px] cursor-pointer items-center justify-center rounded-full bg-zinc-900/55 ring-1 ring-zinc-800/80 backdrop-blur-md transition-transform duration-150 ease-out hover:bg-zinc-900/75 hover:ring-emerald-500/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/70 active:scale-[0.965]"
      >
        {/* SVG Progress Ring */}
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className={`-rotate-90 ${pulseKey > 0 ? "animate-ring-flash" : ""}`}
        >
          <defs>
            <linearGradient id="dhikrRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="55%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>
          </defs>

          {/* Background track */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="rgba(39, 39, 42, 0.9)"
            strokeWidth={STROKE}
          />

          {/* Subtle tasbih ticks */}
          {tickCount > 0 &&
            Array.from({ length: tickCount }).map((_, i) => {
              const angle = (i / tickCount) * 2 * Math.PI;
              const inner = RADIUS - STROKE / 2 - 5;
              const x = SIZE / 2 + Math.cos(angle) * inner;
              const y = SIZE / 2 + Math.sin(angle) * inner;
              const filled = i < (hasTarget ? count : count % 33 || (count > 0 ? 33 : 0));
              return (
                <circle
                  key={i}
                  cx={x}
                  cy={y}
                  r={1.35}
                  fill={filled ? "rgba(52, 211, 153, 0.65)" : "rgba(82, 82, 91, 0.38)"}
                  className="transition-colors duration-200"
                />
              );
            })}

          {/* Active progress arc */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="url(#dhikrRingGradient)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-300 ease-out"
            style={{
              opacity: progress > 0 ? 1 : 0,
            }}
          />
        </svg>

        {/* Centered readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span
            key={bumpKey}
            className={`animate-count-bump font-light tracking-tight tabular-nums transition-colors duration-300 ${
              count >= 10000
                ? "text-4xl"
                : count >= 1000
                  ? "text-5xl"
                  : "text-[62px] leading-none"
            } ${isTargetReached ? "text-emerald-300" : "text-zinc-50"}`}
          >
            {count}
          </span>

          <div className="mt-2.5 flex items-center gap-1.5 text-xs font-medium tracking-wide">
            {hasTarget ? (
              isTargetReached ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-0.5 text-emerald-300">
                  <Check className="h-3 w-3" strokeWidth={2.5} />
                  {cycleCount > 1 ? `${t.cycleLabel} ${cycleCount} • ${target}` : t.completed}
                </span>
              ) : (
                <span className="text-zinc-400 tabular-nums">
                  {t.targetPrefix} <span className="text-zinc-200">{target}</span>
                </span>
              )
            ) : (
              <span className="text-zinc-400">{t.freeUnlimited}</span>
            )}
          </div>

          <span className="mt-2 text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-500 transition-colors group-hover:text-emerald-400/80">
            {t.tapToCount}
          </span>
        </div>
      </button>
    </div>
  );
}
