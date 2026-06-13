import { authHeaders } from "./auth";
import {
  AuthResponse,
  MeResponse,
  PortfolioData,
  PortfolioResponse,
  RecommendationResponse,
  CommunityPost,
  CommunityResponse,
  CreateCommunityPostResponse,
} from "./types";

const GATEWAY_BASE_URL = import.meta.env.VITE_GATEWAY_URL ?? "http://localhost:3000";

async function parseError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { message?: string };
    return body.message ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function registerUser(
  email: string,
  password: string,
  fullName: string,
): Promise<AuthResponse["data"]> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, full_name: fullName }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return ((await response.json()) as AuthResponse).data;
}

export async function loginUser(email: string, password: string): Promise<AuthResponse["data"]> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return ((await response.json()) as AuthResponse).data;
}

export async function fetchCurrentUser(): Promise<MeResponse["data"]["user"]> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/auth/me`, { headers: authHeaders() });
  if (!response.ok) throw new Error(await parseError(response));
  return ((await response.json()) as MeResponse).data.user;
}

export async function fetchPortfolio(): Promise<PortfolioData> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/portfolio`, { headers: authHeaders() });
  if (!response.ok) throw new Error(await parseError(response));
  return ((await response.json()) as PortfolioResponse).data;
}

export async function updatePortfolio(
  assets: PortfolioData["assets"],
  macro_context: PortfolioData["macro_context"],
): Promise<PortfolioData> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/portfolio`, {
    method: "PUT",
    headers: authHeaders(),
    body: JSON.stringify({ assets, macro_context }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  return ((await response.json()) as PortfolioResponse).data;
}

export async function fetchRecommendation(): Promise<RecommendationResponse["data"]> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/recommendations`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(await parseError(response));
  const payload = (await response.json()) as RecommendationResponse;
  if (!payload.success) throw new Error("Gateway returned unsuccessful response.");
  return payload.data;
}

export async function sendChatMessage(
  messages: Array<{ role: "user" | "assistant" | "model"; content: string }>,
): Promise<{ reply: string }> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/chat`, {
    method: "POST",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  const payload = (await response.json()) as { success: boolean; data: { reply: string } };
  return payload.data;
}

export async function fetchCommunityPosts(): Promise<CommunityPost[]> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/community`, {
    headers: authHeaders(),
  });
  if (!response.ok) throw new Error(await parseError(response));
  const payload = (await response.json()) as CommunityResponse;
  return payload.data;
}

export async function createCommunityPost(content: string): Promise<CommunityPost> {
  const response = await fetch(`${GATEWAY_BASE_URL}/api/v1/community`, {
    method: "POST",
    headers: {
      ...authHeaders(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ content }),
  });
  if (!response.ok) throw new Error(await parseError(response));
  const payload = (await response.json()) as CreateCommunityPostResponse;
  return payload.data;
}
