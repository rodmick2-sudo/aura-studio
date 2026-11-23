import React from "react";
import { Layers, Share2 } from "lucide-react";

export default function SidebarSummary({
  activePersona,
  personaCount,
  onUpdatePersona,
  onCopy,
}) {
  const swatches = activePersona.brandKit?.swatches || [];

  return (
    <aside className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <h2 className="text-base font-semibold flex items-center gap-2">
        <Layers className="h-4 w-4 text-rose-400" />
        Brand & Style Summary
      </h2>
      <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3 text-sm">
        <div>
          <span className="text-xs text-slate-500 block">Active Persona</span>
          <span className="font-medium">{activePersona.name}</span>
        </div>
        <div>
          <span className="text-xs text-slate-500 block">
            Aesthetic Direction
          </span>
          <select
            value={activePersona.tone}
            onChange={(e) => onUpdatePersona({ tone: e.target.value })}
            className="mt-1 w-full rounded-lg bg-slate-900 border border-slate-800 px-2.5 py-1.5 text-base sm:text-sm"
          >
            <option>Editorial & Warm</option>
            <option>Minimalist Luxury</option>
            <option>Vibrant Lifestyle</option>
            <option>Classic Mediterranean</option>
          </select>
        </div>
        <div>
          <span className="text-xs text-slate-500 block mb-1.5">
            Active Palette
          </span>
          <div className="flex flex-wrap gap-1.5">
            {swatches.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                onClick={() =>
                  onCopy(
                    `aside-${swatch.id}`,
                    swatch.hex,
                    `Copied ${swatch.hex}`,
                  )
                }
                title={`${swatch.name} (${swatch.hex})`}
                className="h-6 w-6 rounded-md border border-slate-700 hover:scale-110 transition"
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
          </div>
        </div>
        <div>
          <span className="text-xs text-slate-500 block">
            Active Prompt Preview
          </span>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            {activePersona.prompt}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
        <span className="flex items-center gap-1.5">
          <Share2 className="h-3.5 w-3.5" />
          {personaCount} personas saved
        </span>
        <span>v1.4.0</span>
      </div>
    </aside>
  );
}
