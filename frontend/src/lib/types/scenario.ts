export type ScenarioCategory = "CAREER" | "REAL_ESTATE" | "MARKET_SHOCK" | "CUSTOM";
export type ScenarioStatus = "DRAFT" | "ACTIVE_CONSIDERATION" | "ARCHIVED" | "APPLIED";

export interface CashFlowDelta {
  id: string;
  label: string;
  type: "income" | "expense";
  monthlyAmount: number;
  startMonth: number;
  endMonth: number | null;
}

export interface LumpSumTransfer {
  id: string;
  label: string;
  month: number;
  amount: number;
  capitalGainsTaxPct: number;
}

export interface MacroMultipliers {
  inflationDeltaPct: number;
  equityShockPct: number;
  realEstateAdjustmentPct: number;
}

export interface DebtModification {
  id: string;
  label: string;
  monthlyPaymentDelta: number;
  principalDelta: number;
  startMonth: number;
}

export interface ScenarioModifier {
  cashFlowDeltas: CashFlowDelta[];
  lumpSumTransfers: LumpSumTransfer[];
  macroMultipliers: MacroMultipliers;
  debtModifications: DebtModification[];
}

export interface UserPortfolioSnapshot {
  id: string;
  user_id: string;
  snapshot_date: string;
  total_net_worth: number;
  liquid_cash: number;
  monthly_income: number;
  monthly_expenses: number;
  tax_rate_pct: number;
  assets: any[];
  macro_context: Record<string, any>;
}

export interface SavedScenario {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  category: ScenarioCategory;
  status: ScenarioStatus;
  is_pinned: boolean;
  baseline_snapshot_id: string;
  modifiers: ScenarioModifier;
  created_at: string;
  updated_at: string;
}

export interface SimulationTrajectoryPoint {
  month: number;
  label: string;
  baselineNetWorth: number;
  simulatedNetWorth: number;
  deltaNetWorth: number;
  baselineRunwayMonths: number;
  simulatedRunwayMonths: number;
  deltaRunwayMonths: number;
  milestone: string | null;
}

export interface MultiHorizonMetrics {
  m12Delta: { netWorthDelta: number; runwayDelta: number };
  m60Delta: { netWorthDelta: number; runwayDelta: number };
  m120Delta: { netWorthDelta: number; runwayDelta: number };
  m360Delta: { netWorthDelta: number; runwayDelta: number };
}

export interface SimulationResult {
  scenarioId: string;
  title: string;
  isDrifted: boolean;
  driftPercentage: number;
  currentLiveNetWorth: number;
  pinnedSnapshotNetWorth: number;
  trajectory: SimulationTrajectoryPoint[];
  summaryMetrics: MultiHorizonMetrics;
}
