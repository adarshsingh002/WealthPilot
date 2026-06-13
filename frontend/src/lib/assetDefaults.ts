import { DEFAULT_CURRENCY } from "./format";
import { AssetClass, PortfolioAsset } from "./types";

export function newAssetId(): string {
  return `asset_${crypto.randomUUID().slice(0, 8)}`;
}

export function createDefaultAsset(assetClass: AssetClass): PortfolioAsset {
  const base = {
    asset_id: newAssetId(),
    name: "New Asset",
    currency: DEFAULT_CURRENCY,
    current_value: 100000,
  };

  switch (assetClass) {
    case "equity":
      return {
        ...base,
        asset_class: "equity",
        name: "Equity Holding",
        current_value: 500000,
        ticker: "RELIANCE",
        quantity: 10,
        annualized_volatility: 0.25,
        expected_annual_return: 0.12,
      };
    case "crypto":
      return {
        ...base,
        asset_class: "crypto",
        name: "Crypto Holding",
        current_value: 200000,
        symbol: "BTC",
        quantity: 0.05,
        annualized_volatility: 0.6,
        expected_annual_return: 0.15,
      };
    case "precious_metal":
      return {
        ...base,
        asset_class: "precious_metal",
        name: "Physical Gold",
        current_value: 300000,
        metal_type: "gold",
        weight_kg: 0.5,
        inflation_beta: 0.35,
      };
    case "real_estate":
      return {
        ...base,
        asset_class: "real_estate",
        name: "Residential Property",
        current_value: 8000000,
        address_line: "123 MG Road",
        city: "Mumbai",
        postal_code: "400001",
        country_code: "IN",
        area_sqft: 900,
      };
    case "automobile":
      return {
        ...base,
        asset_class: "automobile",
        name: "Vehicle",
        current_value: 600000,
        make: "Maruti",
        model: "Swift",
        model_year: 2021,
        mileage_km: 35000,
        purchase_value: 800000,
        purchase_date: "2021-06-01",
        annual_depreciation_rate: 0.15,
      };
    case "cash":
    default:
      return { ...base, asset_class: "cash", name: "Cash Reserve", current_value: 250000 };
  }
}

export const ASSET_CLASS_LABELS: Record<AssetClass, string> = {
  equity: "Equity",
  crypto: "Crypto",
  precious_metal: "Precious Metal",
  real_estate: "Real Estate",
  automobile: "Automobile",
  cash: "Cash",
};
