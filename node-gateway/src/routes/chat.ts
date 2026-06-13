import { Router, Request, Response } from "express";
import axios from "axios";
import { getDb } from "../db/mongo";
import { requireAuth } from "../middleware/auth";
import { PortfolioSnapshotDocument } from "../types/portfolio";

const router = Router();

/**
 * POST /api/v1/chat
 * - Requires authentication.
 * - Receives the conversation history in `messages`.
 * - Injects the user's current portfolio & macro context.
 * - Queries the Google Gemini API with Google Search grounding.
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

    const systemInstruction = `You are WealthPilot AI, an intelligent personal finance assistant for Indian investors. 
The user's current portfolio assets (amounts in INR, metal weights in kg) are:
${JSON.stringify(normalizedAssets, null, 2)}

Current macroeconomic settings:
${JSON.stringify(snapshot.macro_context, null, 2)}

Provide clear, professional, and actionable financial insights. Clear any doubts about assets, explain buy/sell/hold patterns, and rebalance suggestions. If the user asks for live updates (like stock prices, gold rates, crypto prices, etc.), use the Google Search tool to answer. Keep response formatting clean and use Markdown.`;

    const geminiApiKey = process.env.GEMINI_API_KEY;

    if (!geminiApiKey) {
      // Fallback/Mock Mode if no API Key is provided
      console.warn("GEMINI_API_KEY is not configured. Falling back to mock assistant response.");
      const lastUserMsg = messages[messages.length - 1]?.content || "";
      let reply = "";

      if (/portfolio|asset|own|value/i.test(lastUserMsg)) {
        const total = normalizedAssets.reduce((sum, a) => sum + (a.current_value || 0), 0);
        reply = `You currently own **${normalizedAssets.length} assets** with a total portfolio value of **₹${total.toLocaleString("en-IN")}**. Your holdings include:\n` +
          normalizedAssets.map(a => `- **${a.name}** (${a.asset_class}): ₹${a.current_value.toLocaleString("en-IN")}`).join("\n") +
          `\n\n*(Note: Set \`GEMINI_API_KEY\` in your environment to enable real-time Gen AI chat)*`;
      } else if (/buy|sell|hold|rebalance/i.test(lastUserMsg)) {
        reply = `Looking at your assets, you have depreciating assets like vehicles (e.g. Primary Car) depreciating at ${normalizedAssets.find(a => a.asset_class === "automobile")?.annual_depreciation_rate * 100 || 18}%. \n\nWe recommend **holding** appreciating property (e.g., real estate) and physical gold, and considering **liquidating** depreciating assets to reallocate into equities.\n\n*(Note: Set \`GEMINI_API_KEY\` in your environment to enable real-time Gen AI chat)*`;
      } else {
        reply = `Hello! I am WealthPilot AI. I can answer questions about your holdings, explain buy/sell/hold recommendations, or provide live updates. \n\n*To enable live AI answers, please configure the \`GEMINI_API_KEY\` environment variable in your \`docker-compose.yml\`.*`;
      }

      return res.status(200).json({
        success: true,
        data: {
          reply,
        },
      });
    }

    // Prepare contents array for Gemini API
    const contents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : m.role,
      parts: [{ text: m.content }],
    }));

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiApiKey}`;

    const response = await axios.post(
      geminiUrl,
      {
        contents,
        systemInstruction: {
          parts: [{ text: systemInstruction }],
        },
        tools: [
          {
            googleSearch: {},
          },
        ],
      },
      {
        headers: { "Content-Type": "application/json" },
        timeout: 15_000,
      },
    );

    const replyText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "I apologize, but I could not formulate a response.";

    return res.status(200).json({
      success: true,
      data: {
        reply: replyText,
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
