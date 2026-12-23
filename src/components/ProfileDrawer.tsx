import { useState, type FormEvent } from "react";
import { Check, Infinity as InfinityIcon, Plus, Trash2, X } from "lucide-react";
import type { DhikrProfile } from "../types/dhikr";
import { getProfileDisplayName } from "../i18n/translations";
import { useT } from "../store/useLanguageStore";

interface ProfileDrawerProps {
  open: boolean;
  profiles: DhikrProfile[];
  activeProfileId: string;
  onSelect: (id: string) => void;
  onAdd: (name: string, target: number | null) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

const TARGET_PRESETS: Array<{ value: number | null }> = [
  { value: 33 },
  { value: 99 },
  { value: 100 },
  { value: null },
];

export function ProfileDrawer({
  open,
  profiles,
  activeProfileId,
  onSelect,
  onAdd,
  onDelete,
  onClose,
}: ProfileDrawerProps) {
  const t = useT();
  const [name, setName] = useState("");
  const [targetInput, setTargetInput] = useState<string>("33");
  const [isAdding, setIsAdding] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    const parsedTarget =
      targetInput.trim() === "" ? null : Number.parseInt(targetInput.trim(), 10);
    const validTarget =
      parsedTarget !== null && Number.isFinite(parsedTarget) && parsedTarget > 0
        ? parsedTarget
        : null;

    onAdd(trimmed, validTarget);
    setName("");
    setTargetInput("33");
    setIsAdding(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[82vh] w-full flex-col rounded-t-2xl border-t border-zinc-800 bg-zinc-950/98 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-zinc-100">{t.profilesTitle}</h2>
            <p className="text-[11px] text-zinc-500">{t.profilesCount(profiles.length)}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsAdding((v) => !v)}
              className="flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.addNew}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Add new profile form */}
        {isAdding && (
          <form
            onSubmit={handleSubmit}
            className="border-b border-zinc-800/80 bg-zinc-900/55 px-4 py-3"
          >
            <div className="space-y-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                  {t.dhikrNameLabel}
                </label>
                <input
                  type="text"
                  autoFocus
                  maxLength={40}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.dhikrNamePlaceholder}
                  className="w-full rounded-lg border border-zinc-700/80 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/70 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-400">
                  {t.targetLabel}
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="number"
                    min={1}
                    max={999999}
                    value={targetInput}
                    onChange={(e) => setTargetInput(e.target.value)}
                    placeholder={t.targetPlaceholder}
                    className="w-24 rounded-lg border border-zinc-700/80 bg-zinc-950 px-2.5 py-1.5 text-xs text-zinc-100 tabular-nums placeholder:text-zinc-600 focus:border-emerald-500/70 focus:outline-none"
                  />
                  <div className="flex flex-1 items-center gap-1">
                    {TARGET_PRESETS.map((preset) => {
                      const label = preset.value === null ? t.unlimited : String(preset.value);
                      const active =
                        (preset.value === null && targetInput.trim() === "") ||
                        (preset.value !== null && targetInput.trim() === String(preset.value));
                      return (
                        <button
                          key={preset.value ?? "unlimited"}
                          type="button"
                          onClick={() =>
                            setTargetInput(preset.value === null ? "" : String(preset.value))
                          }
                          className={`flex-1 cursor-pointer rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-colors ${
                            active
                              ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                              : "bg-zinc-800/80 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="cursor-pointer rounded-lg px-3 py-1.5 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  disabled={!name.trim()}
                  className="cursor-pointer rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {t.save}
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Profile list */}
        <div className="custom-scroll flex-1 space-y-1.5 overflow-y-auto p-3">
          {profiles.map((profile) => {
            const isActive = profile.id === activeProfileId;
            const hasTarget = profile.target !== null && profile.target > 0;
            const done = hasTarget && profile.count >= (profile.target ?? 0);
            const displayName = getProfileDisplayName(profile, t);

            return (
              <div
                key={profile.id}
                className={`group flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-all ${
                  isActive
                    ? "border-emerald-500/45 bg-emerald-500/10"
                    : "border-zinc-800/80 bg-zinc-900/45 hover:border-zinc-700 hover:bg-zinc-900/80"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(profile.id);
                    onClose();
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-start"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`truncate text-sm font-medium ${
                          isActive ? "text-emerald-200" : "text-zinc-100"
                        }`}
                      >
                        {displayName}
                      </span>
                      {done && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" strokeWidth={2.5} />
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
                      {hasTarget ? (
                        <span>
                          {t.targetPrefix}: {profile.target}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <InfinityIcon className="h-3 w-3" />
                          {t.unlimited}
                        </span>
                      )}
                      {!profile.isDefault && (
                        <span className="rounded bg-zinc-800 px-1.5 py-px text-[10px] text-zinc-400">
                          {t.customBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-lg px-2 py-1 text-xs font-semibold tabular-nums ${
                      isActive
                        ? "bg-emerald-500/20 text-emerald-300"
                        : "bg-zinc-800/80 text-zinc-300"
                    }`}
                  >
                    {profile.count}
                  </span>
                </button>

                {!profile.isDefault && (
                  <button
                    type="button"
                    onClick={() => onDelete(profile.id)}
                    aria-label={t.deleteProfileAria(displayName)}
                    title={t.deleteProfileTitle}
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-zinc-500 opacity-75 transition-colors hover:bg-red-500/15 hover:text-red-400 hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
