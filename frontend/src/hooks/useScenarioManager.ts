import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  SavedScenario,
  UserPortfolioSnapshot,
  ScenarioModifier,
  SimulationResult,
  ScenarioCategory,
} from "../lib/types/scenario";
import { runClientSimulation } from "../lib/simulationEngine";
import { getStoredToken } from "../lib/auth";

const GATEWAY_URL = import.meta.env.VITE_GATEWAY_URL ?? "http://localhost:3000";

export const DEFAULT_MODIFIERS: ScenarioModifier = {
  cashFlowDeltas: [],
  lumpSumTransfers: [],
  macroMultipliers: { inflationDeltaPct: 0, equityShockPct: 0, realEstateAdjustmentPct: 0 },
  debtModifications: [],
};

export const MOCK_SNAPSHOT: UserPortfolioSnapshot = {
  id: "snap_default",
  user_id: "user_demo",
  snapshot_date: new Date().toISOString(),
  total_net_worth: 15000000, // ₹1.5 Cr
  liquid_cash: 1500000, // ₹15 Lakhs
  monthly_income: 250000, // ₹2.5 Lakhs
  monthly_expenses: 120000, // ₹1.2 Lakhs
  tax_rate_pct: 25.0,
  assets: [
    { name: "Primary Residence", asset_class: "real_estate", current_value: 9000000 },
    { name: "Indian Tech Mutual Fund", asset_class: "equity", current_value: 3000000 },
    { name: "Physical Gold", asset_class: "precious_metal", current_value: 1500000 },
    { name: "Emergency Savings", asset_class: "cash", current_value: 1500000 },
  ],
  macro_context: { inflation_rate: 0.05, market_volatility_index: 18 },
};

export function useScenarioManager() {
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [activeScenario, setActiveScenario] = useState<SavedScenario | null>(null);
  const [draftModifiers, setDraftModifiers] = useState<ScenarioModifier>(DEFAULT_MODIFIERS);
  const [baselineSnapshot, setBaselineSnapshot] = useState<UserPortfolioSnapshot>(MOCK_SNAPSHOT);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Check if draft modifiers differ from active scenario's saved modifiers
  const isDirty = useMemo(() => {
    if (!activeScenario) return false;
    return JSON.stringify(draftModifiers) !== JSON.stringify(activeScenario.modifiers);
  }, [activeScenario, draftModifiers]);

  // Client-side instant simulation result
  const simulationResult: SimulationResult | null = useMemo(() => {
    if (!activeScenario) return null;
    const tempScenario: SavedScenario = {
      ...activeScenario,
      modifiers: draftModifiers,
    };
    return runClientSimulation(tempScenario, baselineSnapshot);
  }, [activeScenario, draftModifiers, baselineSnapshot]);

  // Fetch scenarios list
  const loadScenarios = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = getStoredToken();
      if (!token) {
        // Fallback demo mode if unauthenticated
        const demoScenario: SavedScenario = {
          id: "demo_sc_01",
          user_id: "demo",
          title: "6-Month Career Sabbatical",
          description: "Simulating temporary income pause and side-consulting income",
          category: "CAREER",
          status: "DRAFT",
          is_pinned: true,
          baseline_snapshot_id: MOCK_SNAPSHOT.id,
          modifiers: {
            cashFlowDeltas: [
              {
                id: "cf_sab",
                label: "Income Pause (Sabbatical)",
                type: "expense",
                monthlyAmount: 250000,
                startMonth: 1,
                endMonth: 6,
              },
            ],
            lumpSumTransfers: [],
            macroMultipliers: { inflationDeltaPct: 1.5, equityShockPct: -5, realEstateAdjustmentPct: 0 },
            debtModifications: [],
          },
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setScenarios([demoScenario]);
        setActiveScenario(demoScenario);
        setDraftModifiers(demoScenario.modifiers);
        setLoading(false);
        return;
      }

      const res = await fetch(`${GATEWAY_URL}/api/v1/scenarios`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success && json.data) {
        setScenarios(json.data);
        if (json.data.length > 0) {
          await selectScenario(json.data[0].id);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load scenarios.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Select a scenario by ID and load details
  const selectScenario = useCallback(async (id: string) => {
    try {
      const token = getStoredToken();
      if (!token) {
        const found = scenarios.find((s) => s.id === id);
        if (found) {
          setActiveScenario(found);
          setDraftModifiers(found.modifiers);
        }
        return;
      }

      const res = await fetch(`${GATEWAY_URL}/api/v1/scenarios/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success && json.data) {
        setActiveScenario(json.data.scenario);
        setDraftModifiers(json.data.scenario.modifiers || DEFAULT_MODIFIERS);
        if (json.data.baselineSnapshot) {
          setBaselineSnapshot(json.data.baselineSnapshot);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load scenario details.");
    }
  }, [scenarios]);

  // Save current scenario changes to server
  const saveScenario = useCallback(async (overrideTitle?: string) => {
    if (!activeScenario) return;
    setIsSaving(true);
    try {
      const token = getStoredToken();
      const payload = {
        title: overrideTitle || activeScenario.title,
        modifiers: draftModifiers,
      };

      if (token && activeScenario.id && !activeScenario.id.startsWith("demo_")) {
        const res = await fetch(`${GATEWAY_URL}/api/v1/scenarios/${activeScenario.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (json.success && json.data) {
          setActiveScenario(json.data.scenario);
          setDraftModifiers(json.data.scenario.modifiers);
        }
      } else {
        // Local state update for demo mode
        const updated = {
          ...activeScenario,
          title: overrideTitle || activeScenario.title,
          modifiers: draftModifiers,
          updated_at: new Date().toISOString(),
        };
        setActiveScenario(updated);
        setScenarios((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      }
      setLastSavedTime(new Date().toLocaleTimeString());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setIsSaving(false);
    }
  }, [activeScenario, draftModifiers]);

  // Auto-save debouncer (1500ms after last modifier change)
  useEffect(() => {
    if (isDirty) {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = setTimeout(() => {
        void saveScenario();
      }, 1500);
    }
    return () => {
      if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    };
  }, [isDirty, saveScenario]);

  // Fork current scenario
  const forkScenario = useCallback(async () => {
    if (!activeScenario) return;
    try {
      const token = getStoredToken();
      if (token && !activeScenario.id.startsWith("demo_")) {
        const res = await fetch(`${GATEWAY_URL}/api/v1/scenarios/${activeScenario.id}/fork`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success && json.data) {
          const newSc = json.data.scenario;
          setScenarios((prev) => [newSc, ...prev]);
          await selectScenario(newSc.id);
        }
      } else {
        const newSc: SavedScenario = {
          ...activeScenario,
          id: `sc_fork_${Date.now()}`,
          title: `${activeScenario.title} (Fork)`,
          modifiers: JSON.parse(JSON.stringify(draftModifiers)),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setScenarios((prev) => [newSc, ...prev]);
        setActiveScenario(newSc);
        setDraftModifiers(newSc.modifiers);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fork failed.");
    }
  }, [activeScenario, draftModifiers, selectScenario]);

  // Rebase current scenario to live portfolio
  const rebaseScenario = useCallback(async () => {
    if (!activeScenario) return;
    try {
      const token = getStoredToken();
      if (token && !activeScenario.id.startsWith("demo_")) {
        const res = await fetch(`${GATEWAY_URL}/api/v1/scenarios/${activeScenario.id}/rebase`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success && json.data) {
          setActiveScenario(json.data.scenario);
          setBaselineSnapshot(json.data.baselineSnapshot);
        }
      } else {
        setBaselineSnapshot({
          ...baselineSnapshot,
          snapshot_date: new Date().toISOString(),
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Rebase failed.");
    }
  }, [activeScenario, baselineSnapshot]);

  // Create new preset scenario
  const createPresetScenario = useCallback(
    async (title: string, category: ScenarioCategory, presetModifiers: ScenarioModifier) => {
      try {
        const token = getStoredToken();
        const payload = { title, category, modifiers: presetModifiers };

        if (token) {
          const res = await fetch(`${GATEWAY_URL}/api/v1/scenarios`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(payload),
          });
          const json = await res.json();
          if (json.success && json.data) {
            const newSc = json.data.scenario;
            setScenarios((prev) => [newSc, ...prev]);
            setActiveScenario(newSc);
            setDraftModifiers(newSc.modifiers);
            setBaselineSnapshot(json.data.baselineSnapshot);
          }
        } else {
          const newSc: SavedScenario = {
            id: `sc_preset_${Date.now()}`,
            user_id: "demo",
            title,
            category,
            status: "DRAFT",
            is_pinned: false,
            baseline_snapshot_id: MOCK_SNAPSHOT.id,
            modifiers: presetModifiers,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          setScenarios((prev) => [newSc, ...prev]);
          setActiveScenario(newSc);
          setDraftModifiers(newSc.modifiers);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to create preset scenario.");
      }
    },
    []
  );

  // Reset draft modifiers to last saved active scenario state
  const resetDraft = useCallback(() => {
    if (activeScenario) {
      setDraftModifiers(JSON.parse(JSON.stringify(activeScenario.modifiers)));
    }
  }, [activeScenario]);

  useEffect(() => {
    void loadScenarios();
  }, [loadScenarios]);

  return {
    scenarios,
    activeScenario,
    draftModifiers,
    setDraftModifiers,
    baselineSnapshot,
    simulationResult,
    isDirty,
    isSaving,
    loading,
    error,
    lastSavedTime,
    saveScenario,
    forkScenario,
    rebaseScenario,
    resetDraft,
    selectScenario,
    createPresetScenario,
    loadScenarios,
  };
}
