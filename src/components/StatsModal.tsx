import { useMemo, useState } from "react";
import { BarChart3, ChevronLeft, ChevronRight, Flame, X } from "lucide-react";
import { getLocalDateKey, type DhikrHistoryMap, type DhikrProfile } from "../types/dhikr";
import { getProfileDisplayName } from "../i18n/translations";
import { useLanguageStore, useT } from "../store/useLanguageStore";

interface StatsModalProps {
  open: boolean;
  history: DhikrHistoryMap;
  profiles: DhikrProfile[];
  onClose: () => void;
}

type PeriodTab = "day" | "month" | "year";

interface ChartBar {
  key: string;
  label: string;
  value: number;
  isHighlighted: boolean;
}

function addDays(base: Date, days: number): Date {
  const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  dt.setDate(dt.getDate() + days);
  return dt;
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function computeStreak(history: DhikrHistoryMap): number {
  const today = new Date();
  let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // Allow streak to continue if user hasn't counted yet today but did yesterday
  if ((history[getLocalDateKey(cursor)]?.total ?? 0) === 0) {
    cursor = addDays(cursor, -1);
  }
  let streak = 0;
  while ((history[getLocalDateKey(cursor)]?.total ?? 0) > 0) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

function aggregateByProfile(
  entries: Array<{ total: number; byProfile: Record<string, number> }>,
): { total: number; byProfile: Record<string, number> } {
  let total = 0;
  const byProfile: Record<string, number> = {};
  for (const entry of entries) {
    total += entry.total;
    for (const [pid, count] of Object.entries(entry.byProfile)) {
      byProfile[pid] = (byProfile[pid] ?? 0) + count;
    }
  }
  return { total, byProfile };
}

function formatNumber(n: number): string {
  return n.toLocaleString();
}

export function StatsModal({ open, history, profiles, onClose }: StatsModalProps) {
  const t = useT();
  const language = useLanguageStore((s) => s.language);
  const isRtl = language === "ar";

  const [tab, setTab] = useState<PeriodTab>("day");
  const [cursorDate, setCursorDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const [hoveredBar, setHoveredBar] = useState<ChartBar | null>(null);

  const today = new Date();
  const todayKey = getLocalDateKey(today);
  const currentMonthPrefix = todayKey.slice(0, 7); // YYYY-MM
  const currentYearPrefix = todayKey.slice(0, 4); // YYYY

  const profileMap = useMemo(() => {
    const map = new Map<string, DhikrProfile>();
    for (const p of profiles) {
      map.set(p.id, p);
    }
    return map;
  }, [profiles]);

  // Top always-visible summary cards (today / this month / this year / all-time / streak)
  const summary = useMemo(() => {
    const todayTotal = history[todayKey]?.total ?? 0;
    let monthTotal = 0;
    let yearTotal = 0;
    let allTimeTotal = 0;

    for (const [dateKey, entry] of Object.entries(history)) {
      allTimeTotal += entry.total;
      if (dateKey.startsWith(currentYearPrefix)) {
        yearTotal += entry.total;
      }
      if (dateKey.startsWith(currentMonthPrefix)) {
        monthTotal += entry.total;
      }
    }

    return {
      todayTotal,
      monthTotal,
      yearTotal,
      allTimeTotal,
      streak: computeStreak(history),
    };
  }, [history, todayKey, currentMonthPrefix, currentYearPrefix]);

  // Period-specific analytics
  const periodData = useMemo(() => {
    const cYear = cursorDate.getFullYear();
    const cMonth = cursorDate.getMonth();
    const cKey = getLocalDateKey(cursorDate);

    if (tab === "day") {
      const bars: ChartBar[] = [];
      for (let i = -6; i <= 0; i++) {
        const dt = addDays(cursorDate, i);
        const key = getLocalDateKey(dt);
        bars.push({
          key,
          label: String(dt.getDate()),
          value: history[key]?.total ?? 0,
          isHighlighted: i === 0,
        });
      }

      const dayEntry = history[cKey] ?? { total: 0, byProfile: {} };
      const title = `${cursorDate.getDate()} ${t.statsMonthsLong[cMonth]} ${cYear}`;
      const canGoNext = cKey < todayKey;

      return {
        title,
        total: dayEntry.total,
        byProfile: dayEntry.byProfile,
        activeDays: dayEntry.total > 0 ? 1 : 0,
        avgLabel: t.statsActiveDays,
        avgValue: dayEntry.total > 0 ? "1" : "0",
        bars,
        canGoNext,
      };
    }

    if (tab === "month") {
      const prefix = `${cYear}-${String(cMonth + 1).padStart(2, "0")}`;
      const numDays = daysInMonth(cYear, cMonth);
      const bars: ChartBar[] = [];
      const matchingEntries: Array<{ total: number; byProfile: Record<string, number> }> = [];
      let activeDays = 0;

      for (let d = 1; d <= numDays; d++) {
        const key = `${prefix}-${String(d).padStart(2, "0")}`;
        const entry = history[key];
        const val = entry?.total ?? 0;
        if (entry && val > 0) {
          matchingEntries.push(entry);
          activeDays += 1;
        }
        bars.push({
          key,
          label: d === 1 || d % 5 === 0 || d === numDays ? String(d) : "",
          value: val,
          isHighlighted: key === todayKey,
        });
      }

      const agg = aggregateByProfile(matchingEntries);
      const avg = activeDays > 0 ? Math.round(agg.total / activeDays) : 0;
      const canGoNext = prefix < currentMonthPrefix;

      return {
        title: `${t.statsMonthsLong[cMonth]} ${cYear}`,
        total: agg.total,
        byProfile: agg.byProfile,
        activeDays,
        avgLabel: t.statsDailyAvg,
        avgValue: formatNumber(avg),
        bars,
        canGoNext,
      };
    }

    // Yearly view
    const yearPrefix = String(cYear);
    const bars: ChartBar[] = [];
    const matchingEntries: Array<{ total: number; byProfile: Record<string, number> }> = [];
    let activeDays = 0;
    let activeMonths = 0;

    for (let m = 0; m < 12; m++) {
      const mPrefix = `${yearPrefix}-${String(m + 1).padStart(2, "0")}`;
      let monthSum = 0;
      for (const [dk, entry] of Object.entries(history)) {
        if (dk.startsWith(mPrefix) && entry.total > 0) {
          monthSum += entry.total;
          matchingEntries.push(entry);
          activeDays += 1;
        }
      }
      if (monthSum > 0) activeMonths += 1;
      bars.push({
        key: mPrefix,
        label: t.statsMonthsShort[m],
        value: monthSum,
        isHighlighted: mPrefix === currentMonthPrefix,
      });
    }

    const agg = aggregateByProfile(matchingEntries);
    const avg = activeMonths > 0 ? Math.round(agg.total / activeMonths) : 0;
    const canGoNext = yearPrefix < currentYearPrefix;

    return {
      title: yearPrefix,
      total: agg.total,
      byProfile: agg.byProfile,
      activeDays,
      avgLabel: t.statsMonthlyAvg,
      avgValue: formatNumber(avg),
      bars,
      canGoNext,
    };
  }, [tab, cursorDate, history, todayKey, currentMonthPrefix, currentYearPrefix, t]);

  const breakdownRows = useMemo(() => {
    return Object.entries(periodData.byProfile)
      .filter(([, count]) => count > 0)
      .map(([pid, count]) => {
        const profile = profileMap.get(pid);
        return {
          id: pid,
          name: profile ? getProfileDisplayName(profile, t) : t.statsDeletedProfile,
          count,
          ratio: periodData.total > 0 ? count / periodData.total : 0,
        };
      })
      .sort((a, b) => b.count - a.count);
  }, [periodData, profileMap, t]);

  if (!open) return null;

  const maxBar = Math.max(1, ...periodData.bars.map((b) => b.value));

  const navigate = (delta: number) => {
    setHoveredBar(null);
    if (tab === "day") {
      setCursorDate((prev) => addDays(prev, delta));
    } else if (tab === "month") {
      setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
    } else {
      setCursorDate((prev) => new Date(prev.getFullYear() + delta, prev.getMonth(), 1));
    }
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
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">{t.statsTitle}</h2>
              <p className="text-[10px] text-zinc-500">{t.statsSubtitle}</p>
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

        {/* Content */}
        <div className="custom-scroll flex-1 space-y-3 overflow-y-auto px-4 py-3">
          {/* 3 Summary Cards: Today / Month / Year */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setTab("day");
                setCursorDate(new Date(today.getFullYear(), today.getMonth(), today.getDate()));
                setHoveredBar(null);
              }}
              className={`cursor-pointer rounded-xl border p-2.5 text-center transition-colors ${
                tab === "day"
                  ? "border-emerald-500/45 bg-emerald-500/10"
                  : "border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700"
              }`}
            >
              <div className="text-[10px] font-medium text-zinc-400">{t.statsToday}</div>
              <div className="mt-0.5 text-base font-bold text-zinc-50 tabular-nums">
                {formatNumber(summary.todayTotal)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setTab("month");
                setCursorDate(new Date(today.getFullYear(), today.getMonth(), 1));
                setHoveredBar(null);
              }}
              className={`cursor-pointer rounded-xl border p-2.5 text-center transition-colors ${
                tab === "month"
                  ? "border-emerald-500/45 bg-emerald-500/10"
                  : "border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700"
              }`}
            >
              <div className="text-[10px] font-medium text-zinc-400">{t.statsThisMonth}</div>
              <div className="mt-0.5 text-base font-bold text-zinc-50 tabular-nums">
                {formatNumber(summary.monthTotal)}
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setTab("year");
                setCursorDate(new Date(today.getFullYear(), 0, 1));
                setHoveredBar(null);
              }}
              className={`cursor-pointer rounded-xl border p-2.5 text-center transition-colors ${
                tab === "year"
                  ? "border-emerald-500/45 bg-emerald-500/10"
                  : "border-zinc-800/80 bg-zinc-900/50 hover:border-zinc-700"
              }`}
            >
              <div className="text-[10px] font-medium text-zinc-400">{t.statsThisYear}</div>
              <div className="mt-0.5 text-base font-bold text-zinc-50 tabular-nums">
                {formatNumber(summary.yearTotal)}
              </div>
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-1">
            {(
              [
                { id: "day", label: t.statsTabDay },
                { id: "month", label: t.statsTabMonth },
                { id: "year", label: t.statsTabYear },
              ] as Array<{ id: PeriodTab; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setTab(opt.id);
                  setHoveredBar(null);
                }}
                className={`cursor-pointer rounded-lg py-1.5 text-xs font-medium transition-colors ${
                  tab === opt.id
                    ? "bg-zinc-800 text-emerald-300 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Period Navigator + Chart Card */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/45 p-3">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate(-1)}
                aria-label={t.statsPrevPeriod}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700"
              >
                <ChevronLeft className={`h-4 w-4 ${isRtl ? "rotate-180" : ""}`} />
              </button>

              <div className="text-center">
                <div className="text-xs font-semibold text-zinc-100">{periodData.title}</div>
                <div className="mt-0.5 text-[10px] text-zinc-500 tabular-nums">
                  {hoveredBar
                    ? `${hoveredBar.key}: ${formatNumber(hoveredBar.value)}`
                    : `${t.statsTotalLabel}: ${formatNumber(periodData.total)}`}
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(1)}
                disabled={!periodData.canGoNext}
                aria-label={t.statsNextPeriod}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight className={`h-4 w-4 ${isRtl ? "rotate-180" : ""}`} />
              </button>
            </div>

            {/* Responsive Bar Chart */}
            <div
              dir="ltr"
              className="mt-3 flex h-28 items-end justify-between gap-[3px] px-0.5"
              onMouseLeave={() => setHoveredBar(null)}
            >
              {periodData.bars.map((bar) => {
                const heightPct = bar.value > 0 ? Math.max(8, (bar.value / maxBar) * 100) : 4;
                const isSelectedDay = tab === "day" && bar.isHighlighted;
                return (
                  <div
                    key={bar.key}
                    onMouseEnter={() => setHoveredBar(bar)}
                    onClick={() => {
                      if (tab === "day") {
                        const [y, m, d] = bar.key.split("-").map(Number);
                        setCursorDate(new Date(y, m - 1, d));
                      } else if (tab === "month") {
                        const [y, m, d] = bar.key.split("-").map(Number);
                        setCursorDate(new Date(y, m - 1, d));
                        setTab("day");
                        setHoveredBar(null);
                      } else {
                        const [y, m] = bar.key.split("-").map(Number);
                        setCursorDate(new Date(y, m - 1, 1));
                        setTab("month");
                        setHoveredBar(null);
                      }
                    }}
                    title={`${bar.key}: ${bar.value}`}
                    className="group flex h-full flex-1 cursor-pointer flex-col items-center justify-end"
                  >
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className={`w-full rounded-t-sm transition-all duration-300 ${
                          bar.value === 0
                            ? "bg-zinc-800/60"
                            : isSelectedDay || bar.isHighlighted
                              ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.45)]"
                              : "bg-emerald-500/60 group-hover:bg-emerald-400/90"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`mt-1 h-3 text-[9px] leading-none tabular-nums ${
                        isSelectedDay || bar.isHighlighted
                          ? "font-semibold text-emerald-300"
                          : "text-zinc-500"
                      }`}
                    >
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Secondary stats row */}
            <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-zinc-800/70 pt-2.5 text-[11px]">
              <div className="flex items-center justify-between rounded-lg bg-zinc-950/60 px-2.5 py-1.5">
                <span className="text-zinc-500">{t.statsActiveDays}</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {periodData.activeDays}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-zinc-950/60 px-2.5 py-1.5">
                <span className="text-zinc-500">{periodData.avgLabel}</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {periodData.avgValue}
                </span>
              </div>
            </div>
          </div>

          {/* Breakdown by Dhikr */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/45 p-3">
            <h3 className="mb-2 text-xs font-semibold text-zinc-200">
              {t.statsBreakdownTitle}
            </h3>

            {breakdownRows.length === 0 ? (
              <p className="py-4 text-center text-xs text-zinc-500">{t.statsEmpty}</p>
            ) : (
              <div className="space-y-2.5">
                {breakdownRows.map((row) => (
                  <div key={row.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate pe-2 font-medium text-zinc-200">
                        {row.name}
                      </span>
                      <span className="shrink-0 font-mono text-[11px] font-semibold text-emerald-300 tabular-nums">
                        {formatNumber(row.count)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-300"
                        style={{ width: `${Math.max(4, Math.round(row.ratio * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer summary strip: all-time + streak */}
          <div className="flex items-center justify-between rounded-xl border border-zinc-800/70 bg-zinc-900/35 px-3 py-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              <span className="text-zinc-500">{t.statsAllTime}:</span>
              <span className="font-semibold text-zinc-100 tabular-nums">
                {formatNumber(summary.allTimeTotal)}
              </span>
            </div>

            {summary.streak > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                <Flame className="h-3 w-3" />
                {t.statsStreak(summary.streak)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
