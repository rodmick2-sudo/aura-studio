import React, { useEffect, useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Filesystem, Directory, Encoding } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import {
  INITIAL_PERSONAS,
  WORKSPACE_KEY,
  createDefaultBrandKit,
  loadInitialWorkspace,
  slugifyId,
} from "./data/initialWorkspace";
import Header from "./components/Header";
import StudioView from "./components/StudioView";
import BrandKitView from "./components/BrandKitView";
import ExportView from "./components/ExportView";
import SidebarSummary from "./components/SidebarSummary";
import { useAuraBilling } from "./hooks/useAuraBilling";
import { AuraPaywallModal } from "./components/AuraPaywallModal";

function cloneInitialPersonas() {
  return JSON.parse(JSON.stringify(INITIAL_PERSONAS));
}

export default function App() {
  const initialState = loadInitialWorkspace();

  const [activeTab, setActiveTab] = useState("studio");
  const [personas, setPersonas] = useState(initialState.personas);
  const [activePersonaId, setActivePersonaId] = useState(
    initialState.activePersonaId,
  );

  const [showNewPersonaInput, setShowNewPersonaInput] = useState(false);
  const [newPersonaName, setNewPersonaName] = useState("");

  const [newSwatchName, setNewSwatchName] = useState("");
  const [newSwatchHex, setNewSwatchHex] = useState("#D97706");
  const [includeAnchorsInExport, setIncludeAnchorsInExport] = useState(true);
  const [copiedId, setCopiedId] = useState("");
  const [savedNotice, setSavedNotice] = useState("");
  const [paywallOpen, setPaywallOpen] = useState(false);

  const {
    isPro: _unusedIsPro,
    monthlyPackage,
    annualPackage,
    purchasing,
    error: billingError,
    purchasePlan,
    restorePurchases,
  } = useAuraBilling();
  const isPro = true;

  const requirePro = (action) => {
    if (isPro) {
      action();
      return true;
    }
    setPaywallOpen(true);
    return false;
  };

  const fileInputRef = useRef(null);

  const activePersona = personas[activePersonaId] || Object.values(personas)[0];

  const updateActivePersona = (updater) => {
    setPersonas((prev) => {
      const current = prev[activePersonaId] || Object.values(prev)[0];
      if (!current) return prev;
      const nextPersona =
        typeof updater === "function"
          ? updater(current)
          : { ...current, ...updater };
      return {
        ...prev,
        [current.id]: nextPersona,
      };
    });
  };

  const updateBrandKit = (patch) => {
    updateActivePersona((prev) => ({
      ...prev,
      brandKit: {
        ...(prev.brandKit || {}),
        ...patch,
      },
    }));
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        WORKSPACE_KEY,
        JSON.stringify({ activePersonaId, personas }),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [activePersonaId, personas]);

  const showNotice = (message) => {
    setSavedNotice(message);
    setTimeout(() => setSavedNotice(""), 2800);
  };

  const handleCopy = async (id, text, label = "Copied to clipboard") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      showNotice(label);
      setTimeout(() => setCopiedId(""), 1800);
    } catch {
      showNotice("Clipboard blocked by browser — select and copy manually.");
    }
  };

  const handleCreatePersona = (e) => {
    e.preventDefault();
    if (!isPro && Object.keys(personas).length >= 2) { setPaywallOpen(true); return; }
    if (!isPro && Object.keys(personas).length >= 2) {
      setPaywallOpen(true);
      return;
    }
    const cleanName = newPersonaName.trim();
    if (!cleanName) {
      showNotice("Enter a name for the new persona.");
      return;
    }

    const id = slugifyId(cleanName);
    const created = {
      id,
      name: cleanName,
      tone: "Editorial & Warm",
      aspectRatio: "4:5 (Instagram)",
      presetTitle: `${cleanName} Scene 1`,
      prompt: `Editorial portrait of ${cleanName}, natural lighting, authentic expression, clean composition`,
      brandKit: createDefaultBrandKit({
        visualAnchors: `${cleanName}, consistent facial features, natural skin texture, cohesive look`,
      }),
      presets: [],
    };

    setPersonas((prev) => ({
      ...prev,
      [id]: created,
    }));
    setActivePersonaId(id);
    setNewPersonaName("");
    setShowNewPersonaInput(false);
    showNotice(`Created and switched to "${cleanName}".`);
  };

  const handleDeletePersona = (idToDelete) => {
    const keys = Object.keys(personas);
    if (keys.length <= 1) {
      showNotice("Cannot delete the last remaining persona.");
      return;
    }

    const deletedName = personas[idToDelete]?.name || "Persona";
    const remainingIds = keys.filter((key) => key !== idToDelete);
    const nextActiveId =
      idToDelete === activePersonaId ? remainingIds[0] : activePersonaId;

    setPersonas((prev) => {
      const next = { ...prev };
      delete next[idToDelete];
      return next;
    });
    setActivePersonaId(nextActiveId);
    showNotice(`Deleted "${deletedName}".`);
  };

  const handleResetDefaults = () => {
    const freshPersonas = cloneInitialPersonas();
    const defaultActiveId = Object.keys(freshPersonas)[0] || "andrea-costa";
    setPersonas(freshPersonas);
    setActivePersonaId(defaultActiveId);
    setShowNewPersonaInput(false);
    setNewPersonaName("");
    showNotice("Restored starter personas, Brand Kits, and presets.");
  };

  const handleSavePreset = () => {
    if (!isPro && (activePersona.presets || []).length >= 3) { setPaywallOpen(true); return; }
    if (!isPro && (activePersona.presets || []).length >= 3) {
      setPaywallOpen(true);
      return;
    }
    const cleanTitle =
      activePersona.presetTitle.trim() ||
      `${activePersona.name} (${activePersona.aspectRatio})`;

    const newPreset = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: cleanTitle,
      personaName: activePersona.name,
      tone: activePersona.tone,
      aspectRatio: activePersona.aspectRatio,
      prompt: activePersona.prompt,
      savedAt: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    updateActivePersona((prev) => ({
      ...prev,
      presets: [newPreset, ...(prev.presets || [])],
    }));
    showNotice(`Saved "${cleanTitle}" under ${activePersona.name}.`);
  };

  const handleLoadPreset = (preset) => {
    updateActivePersona((prev) => ({
      ...prev,
      presetTitle: preset.name || prev.presetTitle,
      tone: preset.tone || prev.tone,
      aspectRatio: preset.aspectRatio || prev.aspectRatio,
      prompt: preset.prompt ?? prev.prompt,
    }));
    showNotice(`Loaded "${preset.name}".`);
  };

  const handleDeletePreset = (id) => {
    updateActivePersona((prev) => ({
      ...prev,
      presets: (prev.presets || []).filter((item) => item.id !== id),
    }));
    showNotice("Preset removed.");
  };

  const handleAddSwatch = (e) => {
    e.preventDefault();
    if (!isPro) { setPaywallOpen(true); return; }
    if (!isPro) {
      setPaywallOpen(true);
      return;
    }
    const rawHex = newSwatchHex.trim();
    const cleanHex = rawHex.startsWith("#")
      ? rawHex.toUpperCase()
      : `#${rawHex.toUpperCase()}`;

    if (!/^#[0-9A-F]{6}$/.test(cleanHex)) {
      showNotice("Enter a valid 6-digit hex code (e.g., #C86D51).");
      return;
    }

    const swatch = {
      id: `sw-${Date.now()}`,
      name: newSwatchName.trim() || cleanHex,
      hex: cleanHex,
    };

    updateBrandKit({
      swatches: [...(activePersona.brandKit?.swatches || []), swatch],
    });
    setNewSwatchName("");
    showNotice(
      `Added ${swatch.name} (${swatch.hex}) to ${activePersona.name}.`,
    );
  };

  const handleRemoveSwatch = (id) => {
    updateBrandKit({
      swatches: (activePersona.brandKit?.swatches || []).filter(
        (s) => s.id !== id,
      ),
    });
  };

  const handleExportJson = async () => {
    if (!isPro) { setPaywallOpen(true); return; }
    if (!isPro) {
      setPaywallOpen(true);
      return;
    }
    const fileName = `aura-studio-${activePersona.id}.json`;
    const payload = {
      app: "Aura Studio",
      version: "1.5.0",
      exportedAt: new Date().toISOString(),
      activePersonaId: activePersona.id,
      persona: {
        id: activePersona.id,
        name: activePersona.name,
        tone: activePersona.tone,
        aspectRatio: activePersona.aspectRatio,
        presetTitle: activePersona.presetTitle,
        prompt: activePersona.prompt,
        brandKit: activePersona.brandKit,
        presets: activePersona.presets,
      },
      allPersonas: personas,
    };

    const jsonString = JSON.stringify(payload, null, 2);

    if (Capacitor.isNativePlatform()) {
      try {
        await Filesystem.writeFile({
          path: fileName,
          data: jsonString,
          directory: Directory.Cache,
          encoding: Encoding.UTF8,
        });

        const { uri } = await Filesystem.getUri({
          directory: Directory.Cache,
          path: fileName,
        });

        await Share.share({
          title: fileName,
          text: `Aura Studio backup for ${activePersona.name}`,
          url: uri,
          dialogTitle: "Export Aura Studio JSON",
        });

        showNotice(`Opened share sheet for ${fileName}.`);
      } catch (err) {
        if (err?.message && !/cancel/i.test(err.message)) {
          showNotice(
            "Could not export file on device — check storage permissions.",
          );
        }
      }
      return;
    }

    const blob = new Blob([jsonString], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showNotice(`Exported ${fileName} to Downloads.`);
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result || ""));

        if (
          data &&
          typeof data.allPersonas === "object" &&
          data.allPersonas !== null
        ) {
          const importedEntries = Object.entries(data.allPersonas);
          if (importedEntries.length === 0) {
            showNotice("JSON file contained no personas to import.");
            return;
          }

          setPersonas((prev) => {
            const merged = { ...prev };
            for (const [key, item] of importedEntries) {
              if (item && typeof item === "object") {
                const safeId = item.id || key || slugifyId("persona");
                const safeName =
                  item.name || item.personaName || "Imported Persona";
                merged[safeId] = {
                  id: safeId,
                  name: safeName,
                  tone: item.tone || "Editorial & Warm",
                  aspectRatio: item.aspectRatio || "4:5 (Instagram)",
                  presetTitle: item.presetTitle || `${safeName} Scene`,
                  prompt: item.prompt || "",
                  brandKit: createDefaultBrandKit(item.brandKit || {}),
                  presets: Array.isArray(item.presets) ? item.presets : [],
                };
              }
            }
            return merged;
          });

          const nextActive =
            data.activePersonaId && data.allPersonas[data.activePersonaId]
              ? data.activePersonaId
              : Object.keys(data.allPersonas)[0];
          if (nextActive) {
            setActivePersonaId(nextActive);
          }
          showNotice(
            `Imported ${importedEntries.length} persona(s) from ${file.name}.`,
          );
          return;
        }

        const sourcePersona = data?.persona || data?.currentDraft || data;
        if (!sourcePersona || typeof sourcePersona !== "object") {
          showNotice("Unrecognized JSON format.");
          return;
        }

        const personaLabel =
          sourcePersona.name || sourcePersona.personaName || activePersona.name;
        const importedPresets = Array.isArray(sourcePersona.presets)
          ? sourcePersona.presets
          : Array.isArray(data?.savedPresets)
            ? data.savedPresets
            : activePersona.presets;

        updateActivePersona((prev) => ({
          ...prev,
          name: personaLabel,
          tone: sourcePersona.tone || prev.tone,
          aspectRatio: sourcePersona.aspectRatio || prev.aspectRatio,
          presetTitle:
            sourcePersona.presetTitle || sourcePersona.name || prev.presetTitle,
          prompt: sourcePersona.prompt ?? prev.prompt,
          brandKit: createDefaultBrandKit({
            ...(prev.brandKit || {}),
            ...(sourcePersona.brandKit || {}),
            ...(data?.brandKit || {}),
          }),
          presets: importedPresets,
        }));

        showNotice(
          `Imported settings into "${personaLabel}" from ${file.name}.`,
        );
      } catch {
        showNotice(
          "Could not parse JSON file — check that the file is valid JSON.",
        );
      }
    };
    reader.readAsText(file);
  };

  const triggerImport = () => fileInputRef.current?.click();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleImportFileChange}
        className="hidden"
      />

      <Header
        personas={personas}
        activePersona={activePersona}
        onSelectPersona={(id) => {
          setActivePersonaId(id);
          showNotice(`Switched to ${personas[id]?.name || "persona"}.`);
        }}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        showNewPersonaInput={showNewPersonaInput}
        onToggleNewPersonaInput={() => setShowNewPersonaInput((v) => !v)}
        newPersonaName={newPersonaName}
        onChangeNewPersonaName={setNewPersonaName}
        onCreatePersona={handleCreatePersona}
        onDeletePersona={handleDeletePersona}
        onResetDefaults={handleResetDefaults}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {activeTab === "studio" && (
          <StudioView
            activePersona={activePersona}
            onUpdatePersona={updateActivePersona}
            onTriggerImport={triggerImport}
            onExportJson={handleExportJson}
            onSavePreset={handleSavePreset}
            onLoadPreset={handleLoadPreset}
            onDeletePreset={handleDeletePreset}
            savedNotice={savedNotice}
          />
        )}

        {activeTab === "brand-kit" && (
          <BrandKitView
            activePersona={activePersona}
            onUpdateBrandKit={updateBrandKit}
            newSwatchName={newSwatchName}
            onChangeNewSwatchName={setNewSwatchName}
            newSwatchHex={newSwatchHex}
            onChangeNewSwatchHex={setNewSwatchHex}
            onAddSwatch={handleAddSwatch}
            onRemoveSwatch={handleRemoveSwatch}
            onCopy={handleCopy}
            copiedId={copiedId}
            savedNotice={savedNotice}
          />
        )}

        {activeTab === "export" && (
          <ExportView
            activePersona={activePersona}
            includeAnchorsInExport={includeAnchorsInExport}
            onToggleIncludeAnchors={setIncludeAnchorsInExport}
            onTriggerImport={triggerImport}
            onExportJson={handleExportJson}
            onCopy={handleCopy}
            copiedId={copiedId}
            savedNotice={savedNotice}
          />
        )}

        <SidebarSummary
          activePersona={activePersona}
          personaCount={Object.keys(personas).length}
          onUpdatePersona={updateActivePersona}
          onCopy={handleCopy}
        />
      </main>

      <AuraPaywallModal
        isOpen={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        monthlyPackage={monthlyPackage}
        annualPackage={annualPackage}
        purchasing={purchasing}
        error={billingError}
        onPurchase={purchasePlan}
        onRestore={restorePurchases}
      />
    </div>
  );
}
