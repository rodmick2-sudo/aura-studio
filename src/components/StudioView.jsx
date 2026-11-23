import React, { useState } from "react";
import {
  Sliders,
  Palette,
  Upload,
  FileJson,
  Download,
  CheckCircle2,
  FolderOpen,
  Trash2,
  Wand2,
  Sparkles,
  RotateCcw,
} from "lucide-react";

const MODIFIER_GROUPS = [
  {
    id: "lighting",
    label: "Lighting",
    chips: [
      "golden hour sunlight",
      "soft window light",
      "blue hour rim light",
      "cinematic chiaroscuro",
      "diffused overcast glow",
      "warm candlelit ambiance",
    ],
  },
  {
    id: "camera",
    label: "Camera Angle",
    chips: [
      "eye-level medium portrait",
      "35mm candid street shot",
      "85mm shallow depth of field",
      "low-angle heroic framing",
      "over-the-shoulder perspective",
      "wide environmental shot",
    ],
  },
  {
    id: "mood",
    label: "Mood",
    chips: [
      "editorial & effortless",
      "intimate & warm",
      "bold & confident",
      "serene Mediterranean calm",
      "nostalgic 35mm film grain",
      "high-fashion sleek",
    ],
  },
];

const ALL_MODIFIER_CHIPS = MODIFIER_GROUPS.flatMap((group) => group.chips);

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasChip(prompt, chip) {
  const pattern = new RegExp(`(^|,\\s*)${escapeRegExp(chip)}(\\s*,|$)`, "i");
  return pattern.test(prompt || "");
}

function toggleChipInPrompt(prompt, chip) {
  const base = (prompt || "").trim();
  if (!base) return chip;

  const segments = base
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);

  const existsIndex = segments.findIndex(
    (part) => part.toLowerCase() === chip.toLowerCase(),
  );

  if (existsIndex !== -1) {
    segments.splice(existsIndex, 1);
    return segments.join(", ");
  }

  return [...segments, chip].join(", ");
}

export default function StudioView({
  activePersona,
  onUpdatePersona,
  onTriggerImport,
  onExportJson,
  onSavePreset,
  onLoadPreset,
  onDeletePreset,
  savedNotice,
}) {
  const [showModifiers, setShowModifiers] = useState(true);

  const personaPresets = activePersona.presets || [];
  const activeChipCount = ALL_MODIFIER_CHIPS.filter((chip) =>
    hasChip(activePersona.prompt, chip),
  ).length;

  const handleToggleChip = (chip) => {
    const nextPrompt = toggleChipInPrompt(activePersona.prompt, chip);
    onUpdatePersona({ prompt: nextPrompt });
  };

  const handleClearModifiers = () => {
    const segments = (activePersona.prompt || "")
      .split(",")
      .map((part) => part.trim())
      .filter(
        (part) =>
          part &&
          !ALL_MODIFIER_CHIPS.some(
            (chip) => chip.toLowerCase() === part.toLowerCase(),
          ),
      );
    onUpdatePersona({ prompt: segments.join(", ") });
  };

  return (
    <section className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold flex items-center gap-2">
          <Sliders className="h-4 w-4 text-amber-400" />
          Scene & Visual Direction — {activePersona.name}
        </h2>
        <span className="text-xs px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
          {activePersona.aspectRatio}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Preset Label
          </label>
          <input
            type="text"
            value={activePersona.presetTitle}
            onChange={(e) => onUpdatePersona({ presetTitle: e.target.value })}
            placeholder="e.g., Sunset Cafe"
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-base sm:text-sm focus:outline-none focus:border-amber-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Active Profile Name
          </label>
          <input
            type="text"
            value={activePersona.name}
            onChange={(e) => onUpdatePersona({ name: e.target.value })}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-base sm:text-sm focus:outline-none focus:border-amber-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Format Ratio
          </label>
          <select
            value={activePersona.aspectRatio}
            onChange={(e) => onUpdatePersona({ aspectRatio: e.target.value })}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-base sm:text-sm focus:outline-none focus:border-amber-500"
          >
            <option>4:5 (Instagram)</option>
            <option>9:16 (Reels / TikTok)</option>
            <option>16:9 (Editorial Banner)</option>
            <option>1:1 (Square)</option>
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-medium text-slate-400">
            Creative Prompt
          </label>
          <button
            type="button"
            onClick={() => setShowModifiers((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs text-amber-400 hover:text-amber-300 transition"
          >
            <Wand2 className="h-3.5 w-3.5" />
            {showModifiers ? "Hide Quick Chips" : "Show Quick Chips"}
            {activeChipCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-semibold">
                {activeChipCount}
              </span>
            )}
          </button>
        </div>

        <textarea
          rows={4}
          value={activePersona.prompt}
          onChange={(e) => onUpdatePersona({ prompt: e.target.value })}
          className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-base sm:text-sm focus:outline-none focus:border-amber-500"
        />

        {showModifiers && (
          <div className="mt-3 rounded-xl bg-slate-950/90 border border-slate-800/90 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="h-3 w-3 text-amber-400" />
                Quick Prompt Modifiers (Click to toggle)
              </span>
              {activeChipCount > 0 && (
                <button
                  type="button"
                  onClick={handleClearModifiers}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-400 transition"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear chips ({activeChipCount})
                </button>
              )}
            </div>

            {MODIFIER_GROUPS.map((group) => (
              <div key={group.id} className="space-y-1.5">
                <span className="block text-[11px] font-medium text-slate-500">
                  {group.label}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {group.chips.map((chip) => {
                    const selected = hasChip(activePersona.prompt, chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => handleToggleChip(chip)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer ${
                          selected
                            ? "bg-amber-500/20 border-amber-500/70 text-amber-300 font-medium"
                            : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
                        }`}
                      >
                        {selected ? `✓ ${chip}` : `+ ${chip}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Palette className="h-4 w-4 text-amber-400" />
          <span>Tone: {activePersona.tone}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onTriggerImport}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
          >
            <Upload className="h-4 w-4 text-amber-400" />
            Import JSON
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-sm transition"
          >
            <FileJson className="h-4 w-4 text-amber-400" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={onSavePreset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition"
          >
            <Download className="h-4 w-4" />
            Save Preset
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-800/60 rounded-xl px-3.5 py-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="pt-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-2 text-slate-200">
            <FolderOpen className="h-4 w-4 text-amber-400" />
            {activePersona.name} Presets ({personaPresets.length})
          </h3>
          <span className="text-xs text-slate-500">
            Scoped to active persona
          </span>
        </div>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {personaPresets.length === 0 ? (
            <p className="text-xs text-slate-500 py-3">
              No saved presets for {activePersona.name} yet. Click Save Preset
              above to store one.
            </p>
          ) : (
            personaPresets.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-950 border border-slate-800/90 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-100 truncate">
                      {item.name}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 shrink-0">
                      {item.aspectRatio}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate mt-0.5">
                    {item.tone} · {item.savedAt}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadPreset(item)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-medium transition"
                  >
                    Load
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePreset(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
