import React, { useState, useMemo } from "react";
import { useScenarioManager } from "../hooks/useScenarioManager";
import { ScenarioDrawer } from "../components/sandbox/ScenarioDrawer";
import { InteractiveControlDeck } from "../components/sandbox/InteractiveControlDeck";
import { DualTraceProjectionChart } from "../components/sandbox/DualTraceProjectionChart";
import { ScenarioComparisonMatrix } from "../components/sandbox/ScenarioComparisonMatrix";
import { runClientSimulation } from "../lib/simulationEngine";
import { ScenarioCategory, SavedScenario } from "../lib/types/scenario";
import { Sparkles, Plus, Layers, ShieldCheck, X } from "lucide-react";

export default function WhatIfSandboxPage() {
  const {
    scenarios,
    activeScenario,
    draftModifiers,
    setDraftModifiers,
    baselineSnapshot,
    simulationResult,
    isDirty,
    isSaving,
    lastSavedTime,
    saveScenario,
    forkScenario,
    rebaseScenario,
    resetDraft,
    selectScenario,
    createPresetScenario,
  } = useScenarioManager();

  // Multi-scenario compare list IDs
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<ScenarioCategory>("CUSTOM");

  // Synchronized multi-scenario simulation objects
  const comparedScenarios = useMemo(() => {
    const targetIds = compareIds.length > 0 ? compareIds : scenarios.slice(0, 2).map((s) => s.id);
    return targetIds
      .map((id) => {
        const sc = scenarios.find((s) => s.id === id);
        if (!sc) return null;
        const sim = runClientSimulation(sc, baselineSnapshot);
        return { scenario: sc, simulation: sim };
      })
      .filter((item): item is { scenario: SavedScenario; simulation: any } => item !== null);
  }, [scenarios, compareIds, baselineSnapshot]);

  const handleCreateNewScenario = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    void createPresetScenario(newTitle.trim(), newCategory, draftModifiers);
    setIsNewModalOpen(false);
    setNewTitle("");
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 md:px-8 font-sans antialiased text-slate-100">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Sparkles className="w-3 h-3" /> Life Decision Sandbox
            </span>
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-400">
              360-Month Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mt-2">
            "What-If" Financial Decision Sandbox
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-xl">
            Simulate high-stakes decisions (career sabbaticals, property buys, market shocks) against your baseline portfolio over 30-year horizons.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={forkScenario}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl border border-slate-800 transition-all shadow"
          >
            <Layers className="w-4 h-4 text-indigo-400" /> Fork Current Branch
          </button>

          <button
            onClick={() => setIsNewModalOpen(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-lg shadow-indigo-600/20 active:scale-95"
          >
            <Plus className="w-4 h-4" /> New Scenario
          </button>
        </div>
      </div>

      {/* Main Grid: Drawer (1 Col) + Control Deck & Visualizer (3 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Persistent Scenario Manager Drawer */}
        <div className="lg:col-span-1">
          <ScenarioDrawer
            scenarios={scenarios}
            activeScenario={activeScenario}
            isDirty={isDirty}
            isSaving={isSaving}
            isDrifted={simulationResult?.isDrifted}
            driftPercentage={simulationResult?.driftPercentage}
            lastSavedTime={lastSavedTime}
            onSelectScenario={selectScenario}
            onSaveScenario={() => void saveScenario()}
            onForkScenario={forkScenario}
            onRebaseScenario={rebaseScenario}
            onResetDraft={resetDraft}
            onOpenNewScenarioModal={() => setIsNewModalOpen(true)}
          />
        </div>

        {/* Right Columns: Interactive Control Deck & Dual-Trace Visualizer */}
        <div className="lg:col-span-3 space-y-6">
          <InteractiveControlDeck
            modifiers={draftModifiers}
            onChangeModifiers={setDraftModifiers}
            onApplyPreset={(title, cat, mods) => void createPresetScenario(title, cat, mods)}
          />

          <DualTraceProjectionChart
            trajectory={simulationResult?.trajectory || []}
            scenarioTitle={activeScenario?.title || "Active Scenario"}
          />
        </div>
      </div>

      {/* Bottom Section: Side-by-Side Scenario Comparison Matrix */}
      <ScenarioComparisonMatrix
        allScenarios={scenarios}
        activeScenario={activeScenario}
        activeSimulation={simulationResult}
        comparedScenarios={comparedScenarios}
        onSelectCompareIds={setCompareIds}
      />

      {/* Create New Scenario Modal */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-md shadow-2xl space-y-4 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-base text-white">Create New Scenario Branch</h3>
              <button
                onClick={() => setIsNewModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNewScenario} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold">Scenario Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sabbatical & Freelance Switch"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-300 font-semibold">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ScenarioCategory)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-indigo-500"
                >
                  <option value="CUSTOM">Custom Scenario</option>
                  <option value="CAREER">Career & Income Change</option>
                  <option value="REAL_ESTATE">Real Estate & Property</option>
                  <option value="MARKET_SHOCK">Market Shock / Crash</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20"
                >
                  Create Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
