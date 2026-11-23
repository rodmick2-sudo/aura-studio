import React from "react";
import {
  Anchor,
  Palette,
  Copy,
  Check,
  Trash2,
  Plus,
  CheckCircle2,
} from "lucide-react";

export default function BrandKitView({
  activePersona,
  onUpdateBrandKit,
  newSwatchName,
  onChangeNewSwatchName,
  newSwatchHex,
  onChangeNewSwatchHex,
  onAddSwatch,
  onRemoveSwatch,
  onCopy,
  copiedId,
  savedNotice,
}) {
  const brandKit = activePersona.brandKit || {};
  const swatches = brandKit.swatches || [];

  return (
    <section className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Anchor className="h-4 w-4 text-amber-400" />
            Brand Kit & Consistency Anchors — {activePersona.name}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Persistent visual guardrails stored separately for{" "}
            {activePersona.name}
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-950/70 text-emerald-400 border border-emerald-800/60">
          Auto-saved
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Facial & Physical Consistency Anchors
          </label>
          <textarea
            rows={2}
            value={brandKit.visualAnchors || ""}
            onChange={(e) =>
              onUpdateBrandKit({ visualAnchors: e.target.value })
            }
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-base sm:text-sm focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Signature Wardrobe, Lens & Lighting Rules
          </label>
          <textarea
            rows={2}
            value={brandKit.wardrobeLighting || ""}
            onChange={(e) =>
              onUpdateBrandKit({ wardrobeLighting: e.target.value })
            }
            className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-base sm:text-sm focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Negative Constraints (What to Avoid)
          </label>
          <input
            type="text"
            value={brandKit.negativeRules || ""}
            onChange={(e) =>
              onUpdateBrandKit({ negativeRules: e.target.value })
            }
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-base sm:text-sm focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Palette className="h-4 w-4 text-rose-400" />
            Brand Color Palette (Click swatch to copy hex)
          </h3>
          <span className="text-xs text-slate-500">
            {swatches.length} colors
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {swatches.map((swatch) => (
            <div
              key={swatch.id}
              className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden"
            >
              <button
                type="button"
                onClick={() =>
                  onCopy(swatch.id, swatch.hex, `Copied ${swatch.hex}`)
                }
                className="w-full h-14 flex items-center justify-center relative transition hover:opacity-95"
                style={{ backgroundColor: swatch.hex }}
                title={`Copy ${swatch.hex}`}
              >
                <span className="px-2 py-0.5 rounded bg-slate-950/75 text-[11px] font-mono text-white flex items-center gap-1">
                  {copiedId === swatch.id ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      {swatch.hex}
                    </>
                  )}
                </span>
              </button>
              <div className="px-3 py-2 flex items-center justify-between gap-1">
                <span className="text-xs text-slate-300 truncate">
                  {swatch.name}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveSwatch(swatch.id)}
                  aria-label={`Remove ${swatch.name}`}
                  className="text-slate-500 hover:text-rose-400 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={onAddSwatch}
          className="flex flex-wrap items-center gap-2.5 pt-1"
        >
          <input
            type="color"
            value={newSwatchHex}
            onChange={(e) => onChangeNewSwatchHex(e.target.value)}
            className="h-9 w-11 rounded-lg bg-slate-950 border border-slate-800 cursor-pointer p-1"
          />
          <input
            type="text"
            value={newSwatchHex}
            onChange={(e) => onChangeNewSwatchHex(e.target.value)}
            placeholder="#D97706"
            className="w-28 rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-base sm:text-sm font-mono focus:outline-none focus:border-amber-500"
          />
          <input
            type="text"
            value={newSwatchName}
            onChange={(e) => onChangeNewSwatchName(e.target.value)}
            placeholder="Swatch label (e.g., Sunset Gold)"
            className="flex-1 min-w-[160px] rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-base sm:text-sm focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Swatch
          </button>
        </form>

        {savedNotice && (
          <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-800/60 rounded-xl px-3.5 py-2.5">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}
      </div>
    </section>
  );
}
