import { Router, Request, Response } from "express";
import { getDb } from "../db/mongo.js";
import { requireAuth } from "../middleware/auth.js";
import { mlServiceClient } from "../services/mlClient.js";
import { PortfolioSnapshotDocument } from "../types/portfolio.js";

const router = Router();

/**
 * POST /api/v1/chat
 * - Requires JWT authentication.
 * - Fetches latest portfolio snapshot for authenticated user.
 * - Delegates Gen AI chatbot generation & grounding to Python FastAPI service.
 */
router.post("/api/v1/chat", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { messages } = req.body as {
      messages?: Array<{ role: "user" | "assistant" | "model"; content: string }>;
    };

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ success: false, message: "messages must be an array." });
    }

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
        message: "No portfolio snapshot found. Please create a portfolio first.",
      });
    }

    // Normalize precious metal weights to kg for prompt clarity
    const normalizedAssets = snapshot.assets.map((asset: any) => {
      const a = { ...asset };
      if (a.asset_class === "precious_metal") {
        if (a.weight_kg == null && a.weight_oz != null) {
          a.weight_kg = Math.round(a.weight_oz * 0.0311035 * 1000) / 1000;
        }
        delete a.weight_oz;
      }
      return a;
    });

    const mlResponse = await mlServiceClient.sendChatPrompt({
      messages,
      assets: normalizedAssets,
      macro_context: snapshot.macro_context || {},
    });

    return res.status(200).json({
      success: mlResponse.success,
      data: {
        reply: mlResponse.reply,
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Chat API error:", message);
    return res.status(502).json({
      success: false,
      message: "Failed to fetch response from Gen AI chatbot.",
      error: message,
    });
  }
});

export default router;
