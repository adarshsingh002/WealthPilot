export type AssetCategory =
  | 'Appreciating Assets'
  | 'Lifestyle & Depreciating'
  | 'Inflation Hedges'
  | 'Liquid Cash';

export type AssetClass =
  | 'real_estate'
  | 'automobile'
  | 'precious_metal'
  | 'cash'
  | 'equity';

export type PredictionSource =
  | 'ml_model'
  | 'fallback_heuristic'
  | 'fixed_yield';

export interface PersonalAsset {
  id: string;
  name: string;
  category: AssetCategory;
  assetClass: AssetClass;
  currentValue: number;
  projectedValue12m: number;
  projectedChangePct: number;
  predictionSource: PredictionSource;
  confidenceScore: number;
}

export interface MonthlyTrajectoryPoint {
  month: string;
  baselineNetWorth: number;
  projectedNetWorth: number;
  optimisticBound: number;
  conservativeBound: number;
}
