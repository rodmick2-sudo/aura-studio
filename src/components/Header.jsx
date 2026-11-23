import React, { useEffect, useState } from "react";
import { Sparkles, Users, Plus, Trash2, RotateCcw } from "lucide-react";

const TABS = [
  { id: "studio", label: "Studio" },
  { id: "brand-kit", label: "Brand Kit" },
  { id: "export", label: "Export" },
];

export default function Header({
  personas = {},
  activePersona,
  onSelectPersona,
  activeTab = "studio",
  onSelectTab,
  showNewPersonaInput = false,
  onToggleNewPersonaInput,
  newPersonaName = "",
  onChangeNewPersonaName,
  onCreatePersona,
  onDeletePersona,
  onResetDefaults,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const personaList = Object.values(personas);
  const currentPersona = activePersona ||
    personaList[0] || { id: "", name: "Persona" };
  const canDelete = personaList.length > 1 && Boolean(currentPersona.id);

  useEffect(() => {
    setConfirmDelete(false);
    setConfirmReset(false);
  }, [currentPersona.id]);

  const handleTabClick = (tabId) => {
    setConfirmDelete(false);
    setConfirmReset(false);
    if (typeof onSelectTab === "function") {
      onSelectTab(tabId);
    }
  };

  return (
    <>
      <header className="relative z-10 border-b border-slate-800 bg-slate-900/90 backdrop-blur px-4 sm:px-6 pt-[max(0.875rem,env(safe-area-inset-top))] pb-3.5">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center shadow-lg shrink-0">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-semibold tracking-tight truncate">
                  Aura Studio
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                  Creative Persona & Media Workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl px-2 py-1">
              <Users className="h-3.5 w-3.5 text-amber-400 shrink-0 ml-1" />
              <select
                aria-label="Select Active Persona"
                value={currentPersona.id}
                onChange={(e) =>
                  onSelectPersona && onSelectPersona(e.target.value)
                }
                className="bg-transparent text-base sm:text-xs font-medium text-slate-100 focus:outline-none max-w-[125px] sm:max-w-[180px] truncate py-1"
              >
                {personaList.map((p) => (
                  <option
                    key={p.id}
                    value={p.id}
                    className="bg-slate-900 text-slate-100"
                  >
                    {p.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  setConfirmReset(false);
                  onToggleNewPersonaInput && onToggleNewPersonaInput();
                }}
                title="Add new persona"
                aria-label="Add new persona"
                className="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 transition"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={!canDelete}
                onClick={() => {
                  setConfirmReset(false);
                  setConfirmDelete((prev) => !prev);
                }}
                title={
                  canDelete
                    ? `Delete ${currentPersona.name}`
                    : "At least one persona must remain in your workspace"
                }
                aria-label={`Delete ${currentPersona.name}`}
                className={`h-8 w-8 flex items-center justify-center rounded-lg transition ${
                  canDelete
                    ? "bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400"
                    : "bg-slate-900 text-slate-600 cursor-not-allowed"
                }`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmDelete(false);
                  setConfirmReset((prev) => !prev);
                }}
                title="Reset workspace to starter personas & Brand Kits"
                aria-label="Reset workspace to defaults"
                className="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-800 hover:bg-amber-500/20 hover:text-amber-300 text-slate-400 transition"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>

          <nav
            aria-label="Workspace Sections"
            className="grid grid-cols-3 sm:flex gap-2 w-full sm:w-auto"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => handleTabClick(tab.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-sm font-medium transition cursor-pointer text-center ${
                    isActive
                      ? "bg-amber-500 text-slate-950 font-semibold"
                      : "bg-slate-950/60 sm:bg-transparent text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {confirmDelete && canDelete && (
        <div className="bg-rose-950/70 border-b border-rose-800/70 px-4 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <span className="text-xs text-rose-200">
              Delete <strong>{currentPersona.name}</strong> along with all their
              saved presets and Brand Kit?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onDeletePersona) {
                    onDeletePersona(currentPersona.id);
                  }
                  setConfirmDelete(false);
                }}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition"
              >
                Yes, Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmReset && (
        <div className="bg-amber-950/60 border-b border-amber-800/70 px-4 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <span className="text-xs text-amber-200">
              Reset workspace to starter personas and Brand Kits? Export JSON
              first if you want a backup.
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  if (onResetDefaults) {
                    onResetDefaults();
                  }
                  setConfirmReset(false);
                }}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition"
              >
                Yes, Reset Defaults
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showNewPersonaInput && (
        <div className="bg-slate-900/95 border-b border-slate-800 px-4 sm:px-6 py-3">
          <form
            onSubmit={onCreatePersona}
            className="max-w-6xl mx-auto flex flex-wrap items-center gap-2.5"
          >
            <span className="text-xs font-medium text-amber-400">
              New Persona:
            </span>
            <input
              type="text"
              value={newPersonaName}
              onChange={(e) =>
                onChangeNewPersonaName && onChangeNewPersonaName(e.target.value)
              }
              placeholder="e.g., Mateo Silva or Mind & Body"
              className="flex-1 min-w-[200px] rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2 text-base sm:text-xs focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              className="min-h-[38px] px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition"
            >
              Create Persona
            </button>
            <button
              type="button"
              onClick={() =>
                onToggleNewPersonaInput && onToggleNewPersonaInput()
              }
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </>
  );
}
