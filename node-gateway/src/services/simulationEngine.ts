import {
  SavedScenarioDocument,
  UserPortfolioSnapshotDocument,
  SimulationResult,
  SimulationTrajectoryPoint,
  MultiHorizonMetrics,
} from "../types/scenario.js";

/**
 * Deterministic Simulation Engine for "What-If" Sandbox
 * Performs 360-month iterative compounding, cash flow delta application, lump-sum transfers,
 * macro shock adjustments, and drift detection against live portfolio state.
 */
export function runScenarioSimulation(
  scenario: SavedScenarioDocument,
  baselineSnapshot: UserPortfolioSnapshotDocument,
  currentLiveNetWorth?: number
): SimulationResult {
  const modifiers = scenario.modifiers || {
    cashFlowDeltas: [],
    lumpSumTransfers: [],
    macroMultipliers: { inflationDeltaPct: 0, equityShockPct: 0, realEstateAdjustmentPct: 0 },
    debtModifications: [],
  };

  const { cashFlowDeltas, lumpSumTransfers, macroMultipliers, debtModifications } = modifiers;

  // Initial baseline values
  const v0NetWorth = baselineSnapshot.total_net_worth || 15000000;
  const v0LiquidCash = baselineSnapshot.liquid_cash || 1500000;
  const baseMonthlyIncome = baselineSnapshot.monthly_income || 250000;
  const baseMonthlyExpenses = baselineSnapshot.monthly_expenses || 120000;
  const baseMonthlyBurn = Math.max(1, baseMonthlyExpenses);

  // Drift Detection Logic
  const liveWorth = currentLiveNetWorth ?? v0NetWorth;
  const driftAmount = Math.abs(liveWorth - v0NetWorth);
  const driftPercentage = v0NetWorth > 0 ? (driftAmount / v0NetWorth) * 100 : 0;
  const isDrifted = driftPercentage > 5.0; // Flagged if shift > 5%

  // Asset class base annual growth assumptions
  const baseEquityROI = 0.09; // 9% default
  const baseRealEstateROI = 0.07; // 7% default
  const basePreciousMetalROI = 0.05; // 5% default
  const baseCashYield = 0.03; // 3% default

  // Macro shock adjustments
  const equityROI = Math.max(-0.5, baseEquityROI + (macroMultipliers.equityShockPct / 100));
  const realEstateROI = Math.max(-0.5, baseRealEstateROI + (macroMultipliers.realEstateAdjustmentPct / 100));
  const inflationDelta = macroMultipliers.inflationDeltaPct / 100;
  const monthlyInflationMultiplier = Math.pow(1 + inflationDelta, 1 / 12);

  // Portfolio asset weighting estimates from snapshot
  let equityWeight = 0.4;
  let realEstateWeight = 0.3;
  let preciousMetalWeight = 0.15;
  let cashWeight = 0.15;

  if (baselineSnapshot.assets && baselineSnapshot.assets.length > 0) {
    let eq = 0, re = 0, pm = 0, cs = 0;
    for (const a of baselineSnapshot.assets) {
      const val = a.current_value || 0;
      if (a.asset_class === "equity") eq += val;
      else if (a.asset_class === "real_estate") re += val;
      else if (a.asset_class === "precious_metal") pm += val;
      else cs += val;
    }
    const tot = eq + re + pm + cs;
    if (tot > 0) {
      equityWeight = eq / tot;
      realEstateWeight = re / tot;
      preciousMetalWeight = pm / tot;
      cashWeight = cs / tot;
    }
  }

  // Blended monthly growth rates
  const baselineMonthlyGrowth =
    Math.pow(
      1 +
        (equityWeight * baseEquityROI +
          realEstateWeight * baseRealEstateROI +
          preciousMetalWeight * basePreciousMetalROI +
          cashWeight * baseCashYield),
      1 / 12
    ) - 1;

  const simulatedMonthlyGrowth =
    Math.pow(
      1 +
        (equityWeight * equityROI +
          realEstateWeight * realEstateROI +
          preciousMetalWeight * basePreciousMetalROI +
          cashWeight * baseCashYield),
      1 / 12
    ) - 1;

  // Running simulation state
  let currentBaselineNetWorth = v0NetWorth;
  let currentSimulatedNetWorth = v0NetWorth;
  let currentSimulatedLiquidCash = v0LiquidCash;
  let currentSimulatedExpenses = baseMonthlyExpenses;

  const trajectory: SimulationTrajectoryPoint[] = [];

  for (let m = 0; m <= 360; m++) {
    const isYearMarker = m % 12 === 0;
    const label = m === 0 ? "Now" : `M${m}`;
    let milestoneText: string | null = null;

    if (m > 0) {
      // 1. Compound baseline net worth
      currentBaselineNetWorth *= 1 + baselineMonthlyGrowth;

      // 2. Adjust simulated expenses for inflation
      currentSimulatedExpenses *= monthlyInflationMultiplier;

      // 3. Calculate active cash flow deltas for month m
      let monthlyIncomeDelta = 0;
      let monthlyExpenseDelta = 0;

      for (const cf of cashFlowDeltas) {
        if (m >= cf.startMonth && (cf.endMonth === null || m <= cf.endMonth)) {
          if (cf.type === "income") {
            monthlyIncomeDelta += cf.monthlyAmount;
          } else {
            monthlyExpenseDelta += cf.monthlyAmount;
          }

          if (m === cf.startMonth) {
            milestoneText = `${cf.label} Starts`;
          } else if (m === cf.endMonth) {
            milestoneText = `${cf.label} Ends`;
          }
        }
      }

      // 4. Calculate debt service modifications
      let debtServiceDelta = 0;
      for (const debt of debtModifications) {
        if (m >= debt.startMonth) {
          debtServiceDelta += debt.monthlyPaymentDelta;
        }
      }

      // 5. Apply Lump-Sum Transfers at exact month m
      let lumpSumNet = 0;
      for (const ls of lumpSumTransfers) {
        if (ls.month === m) {
          const taxHaircut = ls.amount > 0 ? (ls.amount * (ls.capitalGainsTaxPct / 100)) : 0;
          const netTransfer = ls.amount - taxHaircut;
          lumpSumNet += netTransfer;
          milestoneText = `${ls.label} (${netTransfer >= 0 ? '+' : ''}₹${Math.abs(netTransfer).toLocaleString()})`;
        }
      }

      // 6. Compound simulated net worth & update liquid cash
      const netMonthlyCashFlow =
        baseMonthlyIncome + monthlyIncomeDelta - (currentSimulatedExpenses + monthlyExpenseDelta + debtServiceDelta);

      currentSimulatedLiquidCash += netMonthlyCashFlow + lumpSumNet;

      // Compound remaining invested capital
      currentSimulatedNetWorth = (currentSimulatedNetWorth + netMonthlyCashFlow + lumpSumNet) * (1 + simulatedMonthlyGrowth);

      // Check for runway depletion milestone
      if (currentSimulatedLiquidCash <= 0 && (!milestoneText || !milestoneText.includes("Runway"))) {
        milestoneText = "Runway Depleted!";
      }
    }

    // Calculate liquid runway months
    const baselineRunwayMonths = Math.max(0, v0LiquidCash / baseMonthlyBurn);
    const simulatedRunwayMonths = Math.max(0, currentSimulatedLiquidCash / Math.max(1, currentSimulatedExpenses));

    const deltaNetWorth = currentSimulatedNetWorth - currentBaselineNetWorth;
    const deltaRunwayMonths = simulatedRunwayMonths - baselineRunwayMonths;

    // Record data point for milestone or annual increments (or months 0..12)
    if (m <= 12 || isYearMarker || milestoneText) {
      trajectory.push({
        month: m,
        label,
        baselineNetWorth: Math.round(currentBaselineNetWorth),
        simulatedNetWorth: Math.round(currentSimulatedNetWorth),
        deltaNetWorth: Math.round(deltaNetWorth),
        baselineRunwayMonths: Math.round(baselineRunwayMonths * 10) / 10,
        simulatedRunwayMonths: Math.round(simulatedRunwayMonths * 10) / 10,
        deltaRunwayMonths: Math.round(deltaRunwayMonths * 10) / 10,
        milestone: milestoneText,
      });
    }
  }

  // Extract key milestone points for multi-horizon summary
  const pointM12 = trajectory.find((p) => p.month === 12) || trajectory[Math.min(12, trajectory.length - 1)];
  const pointM60 = trajectory.find((p) => p.month === 60) || trajectory[Math.min(60, trajectory.length - 1)];
  const pointM120 = trajectory.find((p) => p.month === 120) || trajectory[Math.min(120, trajectory.length - 1)];
  const pointM360 = trajectory[trajectory.length - 1];

  const summaryMetrics: MultiHorizonMetrics = {
    m12Delta: { netWorthDelta: pointM12.deltaNetWorth, runwayDelta: pointM12.deltaRunwayMonths },
    m60Delta: { netWorthDelta: pointM60.deltaNetWorth, runwayDelta: pointM60.deltaRunwayMonths },
    m120Delta: { netWorthDelta: pointM120.deltaNetWorth, runwayDelta: pointM120.deltaRunwayMonths },
    m360Delta: { netWorthDelta: pointM360.deltaNetWorth, runwayDelta: pointM360.deltaRunwayMonths },
  };

  return {
    scenarioId: scenario.id || (scenario._id ? scenario._id.toString() : "draft"),
    title: scenario.title,
    isDrifted,
    driftPercentage: Math.round(driftPercentage * 10) / 10,
    currentLiveNetWorth: Math.round(liveWorth),
    pinnedSnapshotNetWorth: Math.round(v0NetWorth),
    trajectory,
    summaryMetrics,
  };
}
