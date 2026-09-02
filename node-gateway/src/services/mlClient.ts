import axios, { AxiosInstance } from "axios";
import { PortfolioSnapshotDocument } from "../types/portfolio.js";

export interface MlRecommendationResponse {
  user_id: string;
  generated_at: string;
  summary: {
    total_current_value: number;
    projected_total_value_12m: number;
    expected_portfolio_return_pct_12m: number;
    allocation_is_optimized: boolean;
    rebalance_suggestion: string;
  };
  asset_recommendations: Array<{
    asset_id: string;
    asset_class: string;
    action: "buy" | "hold" | "sell";
    rationale: string;
    projected_12m_value?: number;
    projected_12m_return_pct?: number;
  }>;
}

export interface MlChatPayload {
  messages: Array<{ role: "user" | "assistant" | "model"; content: string }>;
  assets: any[];
  macro_context: Record<string, any>;
}

export interface MlChatResponse {
  success: boolean;
  reply: string;
}

class MlServiceClient {
  private readonly http: AxiosInstance;

  constructor(baseURL: string) {
    this.http = axios.create({
      baseURL,
      timeout: 20_000,
      headers: { "Content-Type": "application/json" },
    });
  }

  async getPortfolioRecommendation(
    payload: PortfolioSnapshotDocument,
  ): Promise<MlRecommendationResponse> {
    const response = await this.http.post<MlRecommendationResponse>(
      "/v1/recommendations/portfolio",
      payload,
    );
    return response.data;
  }

  async sendChatPrompt(payload: MlChatPayload): Promise<MlChatResponse> {
    const response = await this.http.post<MlChatResponse>("/v1/chat", payload);
    return response.data;
  }
}

export const mlServiceClient = new MlServiceClient(
  process.env.ML_SERVICE_URL ?? "http://localhost:8000",
);
