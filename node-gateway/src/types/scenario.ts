import { z } from "zod";

export type ScenarioCategory = "CAREER" | "REAL_ESTATE" | "MARKET_SHOCK" | "CUSTOM";
export type ScenarioStatus = "DRAFT" | "ACTIVE_CONSIDERATION" | "ARCHIVED" | "APPLIED";

export interface CashFlowDelta {
  id: string;
  label: string;
  type: "income" | "expense";
  monthlyAmount: number;
  startMonth: number;
  endMonth: number | null; // null = perpetual
}

export interface LumpSumTransfer {
  id: string;
  label: string;
  month: number;
  amount: number; // Positive = inflow (e.g., asset sale), Negative = outflow (e.g., house purchase)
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

export interface UserPortfolioSnapshotDocument {
  _id?: any;
  id?: string;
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

export interface SavedScenarioDocument {
  _id?: any;
  id?: string;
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

// Zod Validation Schemas
export const CashFlowDeltaSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  type: z.enum(["income", "expense"]),
  monthlyAmount: z.number().min(0),
  startMonth: z.number().min(0).max(360),
  endMonth: z.number().min(0).max(360).nullable(),
});

export const LumpSumTransferSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  month: z.number().min(0).max(360),
  amount: z.number(),
  capitalGainsTaxPct: z.number().min(0).max(100).default(0),
});

export const MacroMultipliersSchema = z.object({
  inflationDeltaPct: z.number().default(0),
  equityShockPct: z.number().default(0),
  realEstateAdjustmentPct: z.number().default(0),
});

export const DebtModificationSchema = z.object({
  id: z.string(),
  label: z.string().min(1),
  monthlyPaymentDelta: z.number(),
  principalDelta: z.number(),
  startMonth: z.number().min(0).max(360),
});

export const ScenarioModifierSchema = z.object({
  cashFlowDeltas: z.array(CashFlowDeltaSchema).default([]),
  lumpSumTransfers: z.array(LumpSumTransferSchema).default([]),
  macroMultipliers: MacroMultipliersSchema.default({
    inflationDeltaPct: 0,
    equityShockPct: 0,
    realEstateAdjustmentPct: 0,
  }),
  debtModifications: z.array(DebtModificationSchema).default([]),
});

export const CreateScenarioSchema = z.object({
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  category: z.enum(["CAREER", "REAL_ESTATE", "MARKET_SHOCK", "CUSTOM"]).default("CUSTOM"),
  modifiers: ScenarioModifierSchema.optional(),
});

export const UpdateScenarioSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  category: z.enum(["CAREER", "REAL_ESTATE", "MARKET_SHOCK", "CUSTOM"]).optional(),
  status: z.enum(["DRAFT", "ACTIVE_CONSIDERATION", "ARCHIVED", "APPLIED"]).optional(),
  is_pinned: z.boolean().optional(),
  modifiers: ScenarioModifierSchema.optional(),
});

export const CompareScenariosSchema = z.object({
  scenarioIds: z.array(z.string()).min(2).max(3),
});
