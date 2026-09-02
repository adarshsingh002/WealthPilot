import React, { useState } from "react";
import { SavedScenario, ScenarioCategory } from "../../lib/types/scenario";
import {
  FolderGit2,
  Search,
  Plus,
  GitFork,
  RefreshCw,
  RotateCcw,
  Save,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  Sparkles,
} from "lucide-react";

interface ScenarioDrawerProps {
  scenarios: SavedScenario[];
  activeScenario: SavedScenario | null;
  isDirty: boolean;
  isSaving: boolean;
  isDrifted?: boolean;
  driftPercentage?: number;
  lastSavedTime: string | null;
  onSelectScenario: (id: string) => void;
  onSaveScenario: () => void;
  onForkScenario: () => void;
  onRebaseScenario: () => void;
  onResetDraft: () => void;
  onOpenNewScenarioModal: () => void;
}

export const ScenarioDrawer: React.FC<ScenarioDrawerProps> = ({
  scenarios,
  activeScenario,
  isDirty,
  isSaving,
  isDrifted,
  driftPercentage,
  lastSavedTime,
  onSelectScenario,
  onSaveScenario,
  onForkScenario,
  onRebaseScenario,
  onResetDraft,
  onOpenNewScenarioModal,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>("ALL");

  const filteredScenarios = scenarios.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.description && s.description.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategoryFilter === "ALL" || s.category === selectedCategoryFilter;

    return matchesSearch && matchesCategory;
  });

  const getCategoryBadgeClass = (category: ScenarioCategory) => {
    switch (category) {
      case "CAREER":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "REAL_ESTATE":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "MARKET_SHOCK":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      default:
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between h-full space-y-5 text-slate-100">
      {/* Header & Quick Status */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-md text-white">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-100 text-base tracking-tight">Scenario Manager</h3>
              <p className="text-xs text-slate-400">Save, organize & compare what-if branches</p>
            </div>
          </div>

          <button
            onClick={onOpenNewScenarioModal}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-xl transition-all duration-200 shadow-md shadow-indigo-600/20 active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" /> New
          </button>
        </div>

        {/* Live Portfolio Drift Notification Banner */}
        {isDrifted && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 flex items-start justify-between gap-3 text-xs">
            <div className="flex items-start gap-2 text-amber-300">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Live Portfolio Shifted ({driftPercentage}% shift)</span>
                <p className="text-[11px] text-amber-400/80 mt-0.5">
                  Your baseline net worth has drifted from this pinned snapshot.
                </p>
              </div>
            </div>
            <button
              onClick={onRebaseScenario}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1 rounded-lg text-[11px] shrink-0 transition-all shadow"
            >
              Rebase Now
            </button>
          </div>
        )}

        {/* Search & Category Filter Pills */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search scenarios..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["ALL", "CAREER", "REAL_ESTATE", "MARKET_SHOCK", "CUSTOM"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategoryFilter(cat)}
                className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                  selectedCategoryFilter === cat
                    ? "bg-indigo-600/30 border-indigo-500 text-indigo-300"
                    : "bg-slate-950/40 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {cat === "ALL" ? "All" : cat.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Scenarios List */}
        <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
          {filteredScenarios.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
              No scenarios found
            </div>
          ) : (
            filteredScenarios.map((sc) => {
              const isSelected = activeScenario?.id === sc.id;
              return (
                <div
                  key={sc.id}
                  onClick={() => onSelectScenario(sc.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-1.5 ${
                    isSelected
                      ? "bg-indigo-950/40 border-indigo-500/80 shadow-lg shadow-indigo-500/10"
                      : "bg-slate-950/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {sc.is_pinned && <Bookmark className="w-3 h-3 text-amber-400 shrink-0" />}
                      <span className="font-semibold text-xs text-slate-100 truncate">{sc.title}</span>
                    </div>
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded border ${getCategoryBadgeClass(
                        sc.category
                      )}`}
                    >
                      {sc.category.replace("_", " ")}
                    </span>
                  </div>

                  {sc.description && (
                    <p className="text-[11px] text-slate-400 line-clamp-1">{sc.description}</p>
                  )}

                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                    <span>Status: {sc.status}</span>
                    <span>Updated {new Date(sc.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Controls Deck (Save / Fork / Reset / Auto-save indicator) */}
      <div className="pt-4 border-t border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-1.5">
            {isSaving ? (
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
            ) : isDirty ? (
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span className={isDirty ? "text-amber-400 font-medium" : "text-slate-400"}>
              {isSaving ? "Auto-saving..." : isDirty ? "Unsaved changes" : "All changes saved"}
            </span>
          </div>

          {lastSavedTime && <span className="text-[10px] text-slate-500">Saved {lastSavedTime}</span>}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onSaveScenario}
            disabled={!isDirty || isSaving}
            className="flex items-center justify-center gap-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-xs py-2 rounded-xl transition-all shadow"
          >
            <Save className="w-3.5 h-3.5" /> Save
          </button>

          <button
            onClick={onForkScenario}
            className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs py-2 rounded-xl transition-all border border-slate-700"
          >
            <GitFork className="w-3.5 h-3.5 text-indigo-400" /> Fork
          </button>

          <button
            onClick={onResetDraft}
            disabled={!isDirty}
            className="flex items-center justify-center gap-1 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 font-semibold text-xs py-2 rounded-xl transition-all border border-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
};
