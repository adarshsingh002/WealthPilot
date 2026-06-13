export type AssetClass =
  | "equity"
  | "crypto"
  | "precious_metal"
  | "real_estate"
  | "automobile"
  | "cash";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: UserProfile;
    access_token: string;
  };
}

export interface MeResponse {
  success: boolean;
  data: { user: UserProfile };
}

export interface MacroContext {
  inflation_rate: number;
  market_volatility_index: number;
  interest_rate: number;
}

export interface BaseAsset {
  asset_id: string;
  asset_class: AssetClass;
  name: string;
  currency: string;
  current_value: number;
}

export interface EquityAsset extends BaseAsset {
  asset_class: "equity";
  ticker: string;
  quantity: number;
  annualized_volatility: number;
  expected_annual_return: number;
}

export interface CryptoAsset extends BaseAsset {
  asset_class: "crypto";
  symbol: string;
  quantity: number;
  annualized_volatility: number;
  expected_annual_return: number;
}

export interface PreciousMetalAsset extends BaseAsset {
  asset_class: "precious_metal";
  metal_type: "gold" | "silver";
  weight_kg: number;
  inflation_beta: number;
}

export interface RealEstateAsset extends BaseAsset {
  asset_class: "real_estate";
  address_line: string;
  city: string;
  postal_code: string;
  country_code: string;
  area_sqft: number;
}

export interface AutomobileAsset extends BaseAsset {
  asset_class: "automobile";
  make: string;
  model: string;
  model_year: number;
  mileage_km: number;
  purchase_value: number;
  purchase_date: string;
  annual_depreciation_rate: number;
}

export interface CashAsset extends BaseAsset {
  asset_class: "cash";
}

export type PortfolioAsset =
  | EquityAsset
  | CryptoAsset
  | PreciousMetalAsset
  | RealEstateAsset
  | AutomobileAsset
  | CashAsset;

export interface PortfolioData {
  user_id: string;
  snapshot_date: string;
  macro_context: MacroContext;
  assets: PortfolioAsset[];
}

export interface PortfolioResponse {
  success: boolean;
  data: PortfolioData;
}

export interface RecommendationItem {
  asset_id: string;
  asset_class: string;
  action: "buy" | "hold" | "sell";
  rationale: string;
  projected_12m_value?: number;
  projected_12m_return_pct?: number;
}

export interface PortfolioSummary {
  total_current_value: number;
  projected_total_value_12m: number;
  expected_portfolio_return_pct_12m: number;
  allocation_is_optimized: boolean;
  rebalance_suggestion: string;
}

export interface RecommendationResponse {
  success: boolean;
  data: {
    user_id: string;
    snapshot_date: string;
    recommendation_generated_at: string;
    summary: PortfolioSummary;
    recommendations: RecommendationItem[];
  };
}

export interface CommunityPost {
  _id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
}

export interface CommunityResponse {
  success: boolean;
  data: CommunityPost[];
}

export interface CreateCommunityPostResponse {
  success: boolean;
  data: CommunityPost;
}
