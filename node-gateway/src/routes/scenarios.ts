import { Router, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { getDb } from "../db/mongo.js";
import { requireAuth } from "../middleware/auth.js";
import { runScenarioSimulation } from "../services/simulationEngine.js";
import {
  CreateScenarioSchema,
  UpdateScenarioSchema,
  CompareScenariosSchema,
  SavedScenarioDocument,
  UserPortfolioSnapshotDocument,
} from "../types/scenario.js";
import { PortfolioSnapshotDocument } from "../types/portfolio.js";

const router = Router();

/**
 * Helper to build baseline snapshot from current live portfolio
 */
async function freezeLivePortfolioSnapshot(userId: string, db: any): Promise<UserPortfolioSnapshotDocument> {
  const liveSnapshot = await db
    .collection("portfolio_snapshots")
    .find({ user_id: userId })
    .sort({ snapshot_date: -1 })
    .limit(1)
    .next();

  let assets: any[] = [];
  let macroContext: any = { inflation_rate: 0.05, market_volatility_index: 18 };
  let totalNetWorth = 100000;
  let liquidCash = 25000;

  if (liveSnapshot) {
    assets = liveSnapshot.assets || [];
    macroContext = liveSnapshot.macro_context || macroContext;
    totalNetWorth = assets.reduce((sum: number, a: any) => sum + (a.current_value || 0), 0);
    const cashAssets = assets.filter((a: any) => a.asset_class === "cash");
    liquidCash = cashAssets.reduce((sum: number, a: any) => sum + (a.current_value || 0), 0);
    if (liquidCash === 0 && totalNetWorth > 0) liquidCash = totalNetWorth * 0.15;
  }

  const newSnapshotDoc: UserPortfolioSnapshotDocument = {
    user_id: userId,
    snapshot_date: new Date().toISOString(),
    total_net_worth: totalNetWorth,
    liquid_cash: liquidCash,
    monthly_income: 5000,
    monthly_expenses: 3500,
    tax_rate_pct: 25.0,
    assets,
    macro_context: macroContext,
  };

  const result = await db.collection("user_portfolio_snapshots").insertOne(newSnapshotDoc);
  newSnapshotDoc.id = result.insertedId.toString();
  newSnapshotDoc._id = result.insertedId;
  return newSnapshotDoc;
}

/**
 * POST /api/v1/scenarios
 * Create a new scenario, freeze live portfolio into a snapshot, and store modifiers.
 */
router.post("/api/v1/scenarios", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const parsed = CreateScenarioSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid payload.", errors: parsed.error.format() });
    }

    const db = await getDb();
    const frozenSnapshot = await freezeLivePortfolioSnapshot(userId, db);

    const newScenario: SavedScenarioDocument = {
      user_id: userId,
      title: parsed.data.title,
      description: parsed.data.description || "",
      category: parsed.data.category,
      status: "DRAFT",
      is_pinned: false,
      baseline_snapshot_id: frozenSnapshot.id!,
      modifiers: parsed.data.modifiers || {
        cashFlowDeltas: [],
        lumpSumTransfers: [],
        macroMultipliers: { inflationDeltaPct: 0, equityShockPct: 0, realEstateAdjustmentPct: 0 },
        debtModifications: [],
      },
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const result = await db.collection("saved_scenarios").insertOne(newScenario);
    newScenario.id = result.insertedId.toString();
    newScenario._id = result.insertedId;

    const simulation = runScenarioSimulation(newScenario, frozenSnapshot, frozenSnapshot.total_net_worth);

    return res.status(201).json({
      success: true,
      data: {
        scenario: newScenario,
        baselineSnapshot: frozenSnapshot,
        simulation,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to create scenario.", error: message });
  }
});

/**
 * GET /api/v1/scenarios
 * Returns a list of saved scenarios for the authenticated user with summary metrics.
 */
router.get("/api/v1/scenarios", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const db = await getDb();

    const scenarios = await db
      .collection<SavedScenarioDocument>("saved_scenarios")
      .find({ user_id: userId })
      .sort({ updated_at: -1 })
      .toArray();

    // Fetch live net worth for drift calculation
    const liveSnapshot = await db
      .collection<PortfolioSnapshotDocument>("portfolio_snapshots")
      .find({ user_id: userId })
      .sort({ snapshot_date: -1 })
      .limit(1)
      .next();

    const liveNetWorth = liveSnapshot
      ? liveSnapshot.assets.reduce((sum: number, a: any) => sum + (a.current_value || 0), 0)
      : 100000;

    const items = await Promise.all(
      scenarios.map(async (scenario: SavedScenarioDocument) => {
        let baselineSnapshot: UserPortfolioSnapshotDocument | null = await db
          .collection<any>("user_portfolio_snapshots")
          .findOne({ _id: new ObjectId(scenario.baseline_snapshot_id) });

        if (!baselineSnapshot) {
          baselineSnapshot = {
            id: scenario.baseline_snapshot_id,
            user_id: userId,
            snapshot_date: scenario.created_at,
            total_net_worth: liveNetWorth,
            liquid_cash: liveNetWorth * 0.15,
            monthly_income: 5000,
            monthly_expenses: 3500,
            tax_rate_pct: 25.0,
            assets: [],
            macro_context: {},
          };
        }

        const simulation = runScenarioSimulation(scenario, baselineSnapshot, liveNetWorth);
        return {
          id: scenario._id.toString(),
          title: scenario.title,
          description: scenario.description,
          category: scenario.category,
          status: scenario.status,
          is_pinned: scenario.is_pinned,
          baseline_snapshot_id: scenario.baseline_snapshot_id,
          updated_at: scenario.updated_at,
          created_at: scenario.created_at,
          isDrifted: simulation.isDrifted,
          driftPercentage: simulation.driftPercentage,
          summaryMetrics: simulation.summaryMetrics,
        };
      })
    );

    return res.status(200).json({ success: true, data: items });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to fetch scenarios.", error: message });
  }
});

/**
 * GET /api/v1/scenarios/:id
 * Fetch full scenario payload including baseline snapshot and 360M simulation trajectory.
 */
router.get("/api/v1/scenarios/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const scenarioId = req.params.id;
    const db = await getDb();

    const scenario = await db.collection<SavedScenarioDocument>("saved_scenarios").findOne({
      _id: new ObjectId(scenarioId),
      user_id: userId,
    });

    if (!scenario) {
      return res.status(404).json({ success: false, message: "Scenario not found." });
    }

    scenario.id = scenario._id.toString();

    let baselineSnapshot: UserPortfolioSnapshotDocument | null = await db
      .collection<any>("user_portfolio_snapshots")
      .findOne({ _id: new ObjectId(scenario.baseline_snapshot_id) });

    if (!baselineSnapshot) {
      baselineSnapshot = await freezeLivePortfolioSnapshot(userId, db);
    } else {
      baselineSnapshot.id = baselineSnapshot._id.toString();
    }

    const liveSnapshot = await db
      .collection<PortfolioSnapshotDocument>("portfolio_snapshots")
      .find({ user_id: userId })
      .sort({ snapshot_date: -1 })
      .limit(1)
      .next();

    const liveNetWorth = liveSnapshot && liveSnapshot.assets
      ? liveSnapshot.assets.reduce((sum: number, a: any) => sum + (a.current_value || 0), 0)
      : baselineSnapshot.total_net_worth;

    const simulation = runScenarioSimulation(scenario, baselineSnapshot, liveNetWorth);

    return res.status(200).json({
      success: true,
      data: {
        scenario,
        baselineSnapshot,
        simulation,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to fetch scenario details.", error: message });
  }
});

/**
 * PUT /api/v1/scenarios/:id
 * Updates scenario parameters, title, status, or modifiers.
 */
router.put("/api/v1/scenarios/:id", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const scenarioId = req.params.id;
    const parsed = UpdateScenarioSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Invalid update payload.", errors: parsed.error.format() });
    }

    const db = await getDb();

    const existing = await db.collection<SavedScenarioDocument>("saved_scenarios").findOne({
      _id: new ObjectId(scenarioId),
      user_id: userId,
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Scenario not found." });
    }

    const updateFields: Partial<SavedScenarioDocument> = {
      updated_at: new Date().toISOString(),
    };

    if (parsed.data.title !== undefined) updateFields.title = parsed.data.title;
    if (parsed.data.description !== undefined) updateFields.description = parsed.data.description;
    if (parsed.data.category !== undefined) updateFields.category = parsed.data.category;
    if (parsed.data.status !== undefined) updateFields.status = parsed.data.status;
    if (parsed.data.is_pinned !== undefined) updateFields.is_pinned = parsed.data.is_pinned;
    if (parsed.data.modifiers !== undefined) updateFields.modifiers = parsed.data.modifiers;

    await db.collection("saved_scenarios").updateOne({ _id: new ObjectId(scenarioId) }, { $set: updateFields });

    const updatedScenario = { ...existing, ...updateFields, id: existing._id.toString() };

    let baselineSnapshot: UserPortfolioSnapshotDocument | null = await db
      .collection<any>("user_portfolio_snapshots")
      .findOne({ _id: new ObjectId(existing.baseline_snapshot_id) });

    if (!baselineSnapshot) {
      baselineSnapshot = await freezeLivePortfolioSnapshot(userId, db);
    }

    const simulation = runScenarioSimulation(updatedScenario, baselineSnapshot);

    return res.status(200).json({
      success: true,
      data: {
        scenario: updatedScenario,
        simulation,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to update scenario.", error: message });
  }
});

/**
 * POST /api/v1/scenarios/:id/fork
 * Clones an existing scenario into a new branch for testing micro-variations.
 */
router.post("/api/v1/scenarios/:id/fork", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const scenarioId = req.params.id;
    const db = await getDb();

    const existing = await db.collection<SavedScenarioDocument>("saved_scenarios").findOne({
      _id: new ObjectId(scenarioId),
      user_id: userId,
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Scenario not found." });
    }

    const forkedScenario: SavedScenarioDocument = {
      user_id: userId,
      title: `${existing.title} (Fork)`,
      description: existing.description ? `Forked from: ${existing.description}` : "Forked scenario branch.",
      category: existing.category,
      status: "DRAFT",
      is_pinned: false,
      baseline_snapshot_id: existing.baseline_snapshot_id,
      modifiers: JSON.parse(JSON.stringify(existing.modifiers)),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const result = await db.collection("saved_scenarios").insertOne(forkedScenario);
    forkedScenario.id = result.insertedId.toString();
    forkedScenario._id = result.insertedId;

    return res.status(201).json({
      success: true,
      data: {
        scenario: forkedScenario,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to fork scenario.", error: message });
  }
});

/**
 * POST /api/v1/scenarios/:id/rebase
 * Re-anchors an older scenario to the user's current live portfolio while preserving modifier rules.
 */
router.post("/api/v1/scenarios/:id/rebase", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const scenarioId = req.params.id;
    const db = await getDb();

    const existing = await db.collection<SavedScenarioDocument>("saved_scenarios").findOne({
      _id: new ObjectId(scenarioId),
      user_id: userId,
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Scenario not found." });
    }

    // Freeze new live snapshot
    const newSnapshot = await freezeLivePortfolioSnapshot(userId, db);

    await db.collection("saved_scenarios").updateOne(
      { _id: new ObjectId(scenarioId) },
      {
        $set: {
          baseline_snapshot_id: newSnapshot.id!,
          updated_at: new Date().toISOString(),
        },
      }
    );

    const rebasedScenario = {
      ...existing,
      baseline_snapshot_id: newSnapshot.id!,
      id: existing._id.toString(),
    };

    const simulation = runScenarioSimulation(rebasedScenario, newSnapshot);

    return res.status(200).json({
      success: true,
      data: {
        scenario: rebasedScenario,
        baselineSnapshot: newSnapshot,
        simulation,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to rebase scenario.", error: message });
  }
});

/**
 * POST /api/v1/scenarios/compare
 * Accepts 2 to 3 scenario IDs and returns synchronized 360-month side-by-side comparative matrices.
 */
router.post("/api/v1/scenarios/compare", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const parsed = CompareScenariosSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({ success: false, message: "Provide 2 to 3 scenario IDs.", errors: parsed.error.format() });
    }

    const db = await getDb();
    const scenarioIds = parsed.data.scenarioIds.map((id: string) => new ObjectId(id));

    const scenarios = await db
      .collection<SavedScenarioDocument>("saved_scenarios")
      .find({ _id: { $in: scenarioIds }, user_id: userId })
      .toArray();

    if (scenarios.length < 2) {
      return res.status(404).json({ success: false, message: "Could not find specified scenarios for comparison." });
    }

    const comparisonResults = await Promise.all(
      scenarios.map(async (scenario: SavedScenarioDocument) => {
        let baselineSnapshot: UserPortfolioSnapshotDocument | null = await db
          .collection<any>("user_portfolio_snapshots")
          .findOne({ _id: new ObjectId(scenario.baseline_snapshot_id) });

        if (!baselineSnapshot) {
          baselineSnapshot = await freezeLivePortfolioSnapshot(userId, db);
        }

        scenario.id = scenario._id.toString();
        const simulation = runScenarioSimulation(scenario, baselineSnapshot);
        return {
          scenario,
          simulation,
        };
      })
    );

    return res.status(200).json({
      success: true,
      data: {
        comparedCount: comparisonResults.length,
        comparisons: comparisonResults,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to compare scenarios.", error: message });
  }
});

export default router;
