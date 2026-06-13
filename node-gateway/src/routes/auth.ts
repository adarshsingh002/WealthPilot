import { Router, Request, Response } from "express";
import { handleAuthRouteError, requireAuth } from "../middleware/auth";
import { getUserById, loginUser, registerUser } from "../services/authService";

const router = Router();

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

router.post("/api/v1/auth/register", async (req: Request, res: Response) => {
  try {
    const { email, password, full_name: fullName } = req.body as {
      email?: string;
      password?: string;
      full_name?: string;
    };

    if (!email || !password || !fullName) {
      return res.status(400).json({ success: false, message: "email, password, and full_name are required." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: "Invalid email format." });
    }
    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters." });
    }

    const result = await registerUser(email, password, fullName);
    return res.status(201).json({
      success: true,
      data: {
        user: result.user,
        access_token: result.accessToken,
      },
    });
  } catch (error) {
    return handleAuthRouteError(error, res);
  }
});

router.post("/api/v1/auth/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body as { email?: string; password?: string };

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "email and password are required." });
    }

    const result = await loginUser(email, password);
    return res.status(200).json({
      success: true,
      data: {
        user: result.user,
        access_token: result.accessToken,
      },
    });
  } catch (error) {
    return handleAuthRouteError(error, res);
  }
});

router.get("/api/v1/auth/me", requireAuth, async (req: Request, res: Response) => {
  try {
    const user = await getUserById(req.userId!);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    return res.status(200).json({ success: true, data: { user } });
  } catch (error) {
    return handleAuthRouteError(error, res);
  }
});

export default router;
