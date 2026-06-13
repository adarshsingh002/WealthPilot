export type AssetClass =
  | "equity"
  | "crypto"
  | "precious_metal"
  | "real_estate"
  | "automobile"
  | "cash";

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

export interface MacroContext {
  inflation_rate: number;
  market_volatility_index: number;
  interest_rate: number;
}

export interface PortfolioSnapshotDocument {
  _id?: unknown;
  user_id: string;
  snapshot_date: string;
  assets: PortfolioAsset[];
  macro_context: MacroContext;
}
