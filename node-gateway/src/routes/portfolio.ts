import { Router, Request, Response } from "express";
import { getDb } from "../db/mongo";
import { requireAuth } from "../middleware/auth";
import { MacroContext, PortfolioAsset, PortfolioSnapshotDocument } from "../types/portfolio";

const router = Router();

function isValidMacro(macro: MacroContext): boolean {
  return (
    typeof macro.inflation_rate === "number" &&
    typeof macro.market_volatility_index === "number" &&
    typeof macro.interest_rate === "number"
  );
}

router.get("/api/v1/portfolio", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const db = await getDb();

    const snapshot = await db
      .collection<PortfolioSnapshotDocument>("portfolio_snapshots")
      .find({ user_id: userId })
      .sort({ snapshot_date: -1 })
      .limit(1)
      .next();

    if (!snapshot) {
      return res.status(404).json({ success: false, message: "No portfolio found." });
    }

    // Normalize legacy assets (convert weight_oz to weight_kg)
    snapshot.assets = snapshot.assets.map((asset: any) => {
      if (asset.asset_class === "precious_metal") {
        if (asset.weight_kg == null && asset.weight_oz != null) {
          asset.weight_kg = Math.round(asset.weight_oz * 0.0311035 * 1000) / 1000;
        }
        delete asset.weight_oz;
      }
      return asset;
    });

    return res.status(200).json({
      success: true,
      data: {
        user_id: snapshot.user_id,
        snapshot_date: snapshot.snapshot_date,
        macro_context: snapshot.macro_context,
        assets: snapshot.assets,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to fetch portfolio.", error: message });
  }
});

router.put("/api/v1/portfolio", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { assets, macro_context: macroContext } = req.body as {
      assets?: PortfolioAsset[];
      macro_context?: MacroContext;
    };

    if (!Array.isArray(assets) || assets.length === 0) {
      return res.status(400).json({ success: false, message: "assets must be a non-empty array." });
    }

    if (macroContext && !isValidMacro(macroContext)) {
      return res.status(400).json({ success: false, message: "Invalid macro_context." });
    }

    const db = await getDb();
    const snapshotDate = new Date().toISOString().slice(0, 10);

    const existing = await db
      .collection<PortfolioSnapshotDocument>("portfolio_snapshots")
      .find({ user_id: userId })
      .sort({ snapshot_date: -1 })
      .limit(1)
      .next();

    const macro_context = macroContext ?? existing?.macro_context ?? {
      inflation_rate: 0.03,
      market_volatility_index: 20,
      interest_rate: 0.04,
    };

    if (existing) {
      await db.collection<PortfolioSnapshotDocument>("portfolio_snapshots").updateOne(
        { _id: existing._id },
        {
          $set: {
            snapshot_date: snapshotDate,
            assets,
            macro_context,
          },
        },
      );
    } else {
      await db.collection<PortfolioSnapshotDocument>("portfolio_snapshots").insertOne({
        user_id: userId,
        snapshot_date: snapshotDate,
        assets,
        macro_context,
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user_id: userId,
        snapshot_date: snapshotDate,
        macro_context,
        assets,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({ success: false, message: "Failed to update portfolio.", error: message });
  }
});

export default router;
