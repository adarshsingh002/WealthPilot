import { MacroContext, PortfolioAsset } from "../types/portfolio";

export const STARTER_MACRO: MacroContext = {
  inflation_rate: 0.055,
  market_volatility_index: 24,
  interest_rate: 0.065,
};

/** Starter portfolio — all values in INR (₹), metal weight in kg. */
export const STARTER_ASSETS: PortfolioAsset[] = [
  {
    asset_id: "eq_1",
    asset_class: "equity",
    name: "Reliance Industries",
    currency: "INR",
    current_value: 1300000,
    ticker: "RELIANCE",
    quantity: 120,
    annualized_volatility: 0.26,
    expected_annual_return: 0.11,
  },
  {
    asset_id: "metal_1",
    asset_class: "precious_metal",
    name: "Physical Gold",
    currency: "INR",
    current_value: 500000,
    metal_type: "gold",
    weight_kg: 0.85,
    inflation_beta: 0.42,
  },
  {
    asset_id: "re_1",
    asset_class: "real_estate",
    name: "Apartment Unit",
    currency: "INR",
    current_value: 11500000,
    address_line: "12 MG Road",
    city: "Bangalore",
    postal_code: "560001",
    country_code: "IN",
    area_sqft: 950,
  },
  {
    asset_id: "car_1",
    asset_class: "automobile",
    name: "Primary Car",
    currency: "INR",
    current_value: 850000,
    make: "Toyota",
    model: "Innova",
    model_year: 2019,
    mileage_km: 64000,
    purchase_value: 1500000,
    purchase_date: "2019-08-20",
    annual_depreciation_rate: 0.18,
  },
  {
    asset_id: "cash_1",
    asset_class: "cash",
    name: "Emergency Fund",
    currency: "INR",
    current_value: 1500000,
  },
];
