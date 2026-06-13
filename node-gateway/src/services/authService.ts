import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { getDb } from "../db/mongo";
import { STARTER_ASSETS, STARTER_MACRO } from "../constants/starterPortfolio";
import { JwtPayload, UserDocument, UserProfile } from "../types/user";

const SALT_ROUNDS = 12;

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return secret;
}

function getJwtExpiresIn(): string {
  return process.env.JWT_EXPIRES_IN ?? "24h";
}

function toUserProfile(user: UserDocument): UserProfile {
  return {
    id: user._id!.toString(),
    email: user.email,
    full_name: user.full_name,
    created_at: user.created_at.toISOString(),
  };
}

export function signAccessToken(userId: string, email: string): string {
  const payload: JwtPayload = { sub: userId, email };
  return jwt.sign(payload, getJwtSecret(), { expiresIn: getJwtExpiresIn() });
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, getJwtSecret()) as JwtPayload;
}

export async function registerUser(
  email: string,
  password: string,
  fullName: string,
): Promise<{ user: UserProfile; accessToken: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDb();

  const existing = await db.collection<UserDocument>("users").findOne({ email: normalizedEmail });
  if (existing) {
    throw new AuthError("Email is already registered.", 409);
  }

  const now = new Date();
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const insertResult = await db.collection<UserDocument>("users").insertOne({
    email: normalizedEmail,
    password_hash: passwordHash,
    full_name: fullName.trim(),
    created_at: now,
    updated_at: now,
  });

  const userId = insertResult.insertedId.toString();
  await createStarterPortfolio(userId);

  const user: UserDocument = {
    _id: insertResult.insertedId,
    email: normalizedEmail,
    password_hash: passwordHash,
    full_name: fullName.trim(),
    created_at: now,
    updated_at: now,
  };

  const accessToken = signAccessToken(userId, normalizedEmail);
  return { user: toUserProfile(user), accessToken };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<{ user: UserProfile; accessToken: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  const db = await getDb();
  const user = await db.collection<UserDocument>("users").findOne({ email: normalizedEmail });

  if (!user) {
    throw new AuthError("Invalid email or password.", 401);
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    throw new AuthError("Invalid email or password.", 401);
  }

  const accessToken = signAccessToken(user._id!.toString(), user.email);
  return { user: toUserProfile(user), accessToken };
}

export async function getUserById(userId: string): Promise<UserProfile | null> {
  if (!ObjectId.isValid(userId)) return null;
  const db = await getDb();
  const user = await db
    .collection<UserDocument>("users")
    .findOne({ _id: new ObjectId(userId) });
  return user ? toUserProfile(user) : null;
}

async function createStarterPortfolio(userId: string): Promise<void> {
  const db = await getDb();
  const snapshotDate = new Date().toISOString().slice(0, 10);

  await db.collection("portfolio_snapshots").insertOne({
    user_id: userId,
    snapshot_date: snapshotDate,
    macro_context: STARTER_MACRO,
    assets: STARTER_ASSETS,
  });
}

export class AuthError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AuthError";
    this.statusCode = statusCode;
  }
}
