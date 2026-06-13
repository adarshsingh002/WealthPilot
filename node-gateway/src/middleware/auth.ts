import { NextFunction, Request, Response } from "express";
import { AuthError, verifyAccessToken } from "../services/authService.js";

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ success: false, message: "Authentication required." });
    return;
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ success: false, message: "Authentication required." });
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.userId = payload.sub;
    req.userEmail = payload.email;
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired token." });
  }
}

export function handleAuthRouteError(error: unknown, res: Response): Response {
  if (error instanceof AuthError) {
    return res.status(error.statusCode).json({ success: false, message: error.message });
  }

  const message = error instanceof Error ? error.message : "Unknown error";
  return res.status(500).json({ success: false, message: "Authentication request failed.", error: message });
}
