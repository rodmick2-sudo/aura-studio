import React from "react";
import {
  Share2,
  Upload,
  Image as ImageIcon,
  Film,
  Copy,
  Check,
  FileJson,
  CheckCircle2,
} from "lucide-react";

export default function ExportView({
  activePersona,
  includeAnchorsInExport,
  onToggleIncludeAnchors,
  onTriggerImport,
  onExportJson,
  onCopy,
  copiedId,
  savedNotice,
}) {
  const ratioFlag = activePersona.aspectRatio.split(" ")[0];
  const swatches = activePersona.brandKit?.swatches || [];

  const compiledImagePrompt = [
    includeAnchorsInExport
      ? (activePersona.brandKit?.visualAnchors || "").trim()
      : "",
    activePersona.prompt.trim(),
    includeAnchorsInExport
      ? (activePersona.brandKit?.wardrobeLighting || "").trim()
      : "",
    `Tone: ${activePersona.tone}`,
    `--ar ${ratioFlag}`,
  ]
    .filter(Boolean)
    .join(", ");

  const cleanScene = activePersona.prompt.replace(/\s+/g, " ").trim();
  const cleanAnchors = (activePersona.brandKit?.visualAnchors || "").replace(/\s+/g, " ").trim();

  const compiledVideoPrompt = [
    cleanAnchors ? `${activePersona.name}, ${cleanAnchors}` : activePersona.name,
    cleanScene,
    "Slow handheld push-in, subtle natural hair and fabric movement, warm ambient light shift, 24fps cinematic motion",
    `--ar ${ratioFlag}`,
  ]
    .filter(Boolean)
    .join(", ");

  const compiledSpecSheet = [
    `PROJECT: ${activePersona.presetTitle || "Untitled Scene"}`,
    `PERSONA: ${activePersona.name}`,
    `TONE: ${activePersona.tone} | RATIO: ${activePersona.aspectRatio}`,
    `PALETTE: ${swatches.map((s) => `${s.name} (${s.hex})`).join(", ")}`,
    `PROMPT: ${compiledImagePrompt}`,
    `AVOID: ${activePersona.brandKit?.negativeRules || ""}`,
  ].join("\n");

  return (
    <section className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold flex items-center gap-2">
            <Share2 className="h-4 w-4 text-amber-400" />
            Ready-to-Paste Prompt Compiler — {activePersona.name}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Combines {activePersona.name}&apos;s active scene with their Brand
            Kit
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onTriggerImport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition"
          >
            <Upload className="h-3.5 w-3.5 text-amber-400" />
            Import JSON
          </button>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300 bg-slate-950 border border-slate-800 px-3 py-1.5 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={includeAnchorsInExport}
              onChange={(e) => onToggleIncludeAnchors(e.target.checked)}
              className="accent-amber-500"
            />
            Inject Brand Kit anchors
          </label>
        </div>
      </div>

      <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
            <ImageIcon className="h-3.5 w-3.5" />
            Master Image Prompt (Midjourney / Flux / Nano Banana)
          </span>
          <button
            type="button"
            onClick={() =>
              onCopy("img-prompt", compiledImagePrompt, "Copied image prompt.")
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-medium transition"
          >
            {copiedId === "img-prompt" ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Prompt
              </>
            )}
          </button>
        </div>
        <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed bg-slate-900/70 p-3 rounded-lg border border-slate-800/80">
          {compiledImagePrompt}
        </pre>
      </div>

      <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-rose-400 flex items-center gap-1.5">
            <Film className="h-3.5 w-3.5" />
            Short-Form Video Motion Prompt (Reels / TikTok / Omni)
          </span>
          <button
            type="button"
            onClick={() =>
              onCopy("vid-prompt", compiledVideoPrompt, "Copied video prompt.")
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-medium transition"
          >
            {copiedId === "vid-prompt" ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Video Cue
              </>
            )}
          </button>
        </div>
        <pre className="text-xs text-slate-200 whitespace-pre-wrap font-mono leading-relaxed bg-slate-900/70 p-3 rounded-lg border border-slate-800/80">
          {compiledVideoPrompt}
        </pre>
      </div>

      <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">
            Full Production Spec & Negative Rules
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onCopy(
                  "spec-sheet",
                  compiledSpecSheet,
                  "Copied full spec sheet.",
                )
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-xs font-medium transition"
            >
              {copiedId === "spec-sheet" ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Spec
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onExportJson}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold transition"
            >
              <FileJson className="h-3.5 w-3.5" />
              Download JSON
            </button>
          </div>
        </div>
        <pre className="text-xs text-slate-300 whitespace-pre-wrap font-mono leading-relaxed bg-slate-900/70 p-3 rounded-lg border border-slate-800/80">
          {compiledSpecSheet}
        </pre>
      </div>

      {savedNotice && (
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/50 border border-emerald-800/60 rounded-xl px-3.5 py-2.5">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}
    </section>
  );
}
