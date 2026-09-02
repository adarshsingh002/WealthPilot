import { Router, Request, Response } from "express";
import { getDb } from "../db/mongo.js";
import { requireAuth } from "../middleware/auth.js";
import { mlServiceClient } from "../services/mlClient.js";
import { PortfolioSnapshotDocument } from "../types/portfolio.js";

const router = Router();

/**
 * GET /api/v1/recommendations
 * - Requires JWT (user id from token only).
 * - Fetches latest portfolio snapshot for authenticated user.
 * - Calls Python ML service and returns unified response.
 */
router.get("/api/v1/recommendations", requireAuth, async (req: Request, res: Response) => {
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
      return res.status(404).json({
        success: false,
        message: "No portfolio snapshot found for user.",
      });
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

    const mlResponse = await mlServiceClient.getPortfolioRecommendation(snapshot);

    return res.status(200).json({
      success: true,
      data: {
        user_id: userId,
        snapshot_date: snapshot.snapshot_date,
        recommendation_generated_at: mlResponse.generated_at,
        summary: mlResponse.summary,
        recommendations: mlResponse.asset_recommendations,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(502).json({
      success: false,
      message: "Failed to generate portfolio recommendation.",
      error: message,
    });
  }
});

export default router;
