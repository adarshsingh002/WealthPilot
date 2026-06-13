import { Router, Request, Response } from "express";
import { getDb } from "../db/mongo.js";
import { requireAuth } from "../middleware/auth.js";
import { ObjectId } from "mongodb";
import { UserDocument } from "../types/user.js";

interface CommunityPostDocument {
  _id?: ObjectId;
  user_id: string;
  user_name: string;
  content: string;
  created_at: Date;
}

const router = Router();

/**
 * GET /api/v1/community
 * - Requires authentication.
 * - Fetches the 50 most recent community posts.
 */
router.get("/api/v1/community", requireAuth, async (req: Request, res: Response) => {
  try {
    const db = await getDb();
    const posts = await db
      .collection<CommunityPostDocument>("community_posts")
      .find({})
      .sort({ created_at: -1 })
      .limit(50)
      .toArray();

    return res.status(200).json({
      success: true,
      data: posts,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      success: false,
      message: "Failed to fetch community posts.",
      error: message,
    });
  }
});

/**
 * POST /api/v1/community
 * - Requires authentication.
 * - Creates a new community post and broadcasts it to Socket.io clients.
 */
router.post("/api/v1/community", requireAuth, async (req: Request, res: Response) => {
  try {
    const userId = req.userId!;
    const { content } = req.body as { content?: string };

    if (!content || typeof content !== "string" || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: "content is required and must be a non-empty string.",
      });
    }

    const db = await getDb();

    // Fetch poster's full name from users collection
    const user = await db
      .collection<UserDocument>("users")
      .findOne({ _id: new ObjectId(userId) });

    const userName = user?.full_name || "Anonymous User";

    const newPost: CommunityPostDocument = {
      user_id: userId,
      user_name: userName,
      content: content.trim(),
      created_at: new Date(),
    };

    const result = await db
      .collection<CommunityPostDocument>("community_posts")
      .insertOne(newPost);

    const postPayload = {
      _id: result.insertedId.toString(),
      ...newPost,
    };

    // Broadcast new post to all active Socket.io clients
    const io = req.app.get("io");
    if (io) {
      io.emit("message", postPayload);
    }

    return res.status(201).json({
      success: true,
      data: postPayload,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      success: false,
      message: "Failed to create community post.",
      error: message,
    });
  }
});

export default router;
