from __future__ import annotations

import math
from datetime import date

from app.models.contracts import (
    AssetClass,
    AssetRecommendation,
    AutomobileAsset,
    PortfolioRecommendationResponse,
    PortfolioRequest,
    PreciousMetalAsset,
    RealEstateAsset,
    RecommendationAction,
    OptimizationSummary,
)


# Mock location growth table. In production this should come from a market data service.
LOCATION_ANNUAL_GROWTH = {
    "mumbai": 0.09,
    "bangalore": 0.08,
    "new york": 0.06,
    "san francisco": 0.05,
    "london": 0.045,
    "default": 0.04,
}


def _project_auto_value_12m(asset: AutomobileAsset) -> float:
    """Continuous depreciation formula: V(t) = V0 * e^(-r*t), where t = 1 year."""
    return asset.current_value * math.exp(-asset.annual_depreciation_rate * 1.0)


def _project_real_estate_value_12m(asset: RealEstateAsset) -> tuple[float, float]:
    key = asset.city.strip().lower()
    annual_growth = LOCATION_ANNUAL_GROWTH.get(key, LOCATION_ANNUAL_GROWTH["default"])
    projected = asset.current_value * (1 + annual_growth)
    return projected, annual_growth


def _project_metal_value_12m(
    asset: PreciousMetalAsset, inflation_rate: float, market_volatility_index: float
) -> tuple[float, float]:
    # Simplified hedge model: metals benefit from inflation and elevated volatility.
    # When volatility > 20, risk-off demand adds premium.
    volatility_premium = max(0.0, (market_volatility_index - 20.0) * 0.0015)
    expected_growth = max(-0.05, min(0.20, inflation_rate * asset.inflation_beta + volatility_premium))
    projected = asset.current_value * (1 + expected_growth)
    return projected, expected_growth


def generate_portfolio_recommendation(
    request: PortfolioRequest,
) -> PortfolioRecommendationResponse:
    asset_recommendations: list[AssetRecommendation] = []
    total_current = 0.0
    total_projected = 0.0

    autos: list[tuple[AutomobileAsset, float]] = []
    best_growth_alternative = 0.0

    for asset in request.assets:
        total_current += asset.current_value

        if asset.asset_class == AssetClass.AUTOMOBILE:
            projected = _project_auto_value_12m(asset)
            ret = (projected / asset.current_value) - 1
            total_projected += projected
            autos.append((asset, ret))
            asset_recommendations.append(
                AssetRecommendation(
                    asset_id=asset.asset_id,
                    asset_class=asset.asset_class,
                    action=RecommendationAction.HOLD,
                    rationale="Automobile is a depreciating asset; monitor for liquidation timing.",
                    projected_12m_value=round(projected, 2),
                    projected_12m_return_pct=round(ret * 100, 2),
                )
            )
            continue

        if asset.asset_class == AssetClass.REAL_ESTATE:
            projected, growth = _project_real_estate_value_12m(asset)
            ret = (projected / asset.current_value) - 1
            best_growth_alternative = max(best_growth_alternative, growth)
            total_projected += projected
            asset_recommendations.append(
                AssetRecommendation(
                    asset_id=asset.asset_id,
                    asset_class=asset.asset_class,
                    action=RecommendationAction.BUY if growth >= 0.06 else RecommendationAction.HOLD,
                    rationale=f"Localized growth model estimates ~{growth * 100:.1f}% annual appreciation.",
                    projected_12m_value=round(projected, 2),
                    projected_12m_return_pct=round(ret * 100, 2),
                )
            )
            continue

        if asset.asset_class == AssetClass.PRECIOUS_METAL:
            projected, growth = _project_metal_value_12m(
                asset, request.macro_context.inflation_rate, request.macro_context.market_volatility_index
            )
            ret = (projected / asset.current_value) - 1
            best_growth_alternative = max(best_growth_alternative, growth)
            total_projected += projected
            asset_recommendations.append(
                AssetRecommendation(
                    asset_id=asset.asset_id,
                    asset_class=asset.asset_class,
                    action=RecommendationAction.BUY if growth > 0.03 else RecommendationAction.HOLD,
                    rationale="Precious metal provides inflation/volatility hedge characteristics.",
                    projected_12m_value=round(projected, 2),
                    projected_12m_return_pct=round(ret * 100, 2),
                )
            )
            continue

        # For equity/crypto/cash we keep a conservative hold policy in this baseline.
        projected = asset.current_value
        total_projected += projected
        asset_recommendations.append(
            AssetRecommendation(
                asset_id=asset.asset_id,
                asset_class=asset.asset_class,
                action=RecommendationAction.HOLD,
                rationale="No class-specific optimization rule triggered in baseline engine.",
                projected_12m_value=round(projected, 2),
                projected_12m_return_pct=0.0,
            )
        )

    # Overwrite action for cars that are strong liquidation candidates.
    for auto_asset, auto_ret in autos:
        if auto_ret < -0.12 and best_growth_alternative > 0.04:
            for recommendation in asset_recommendations:
                if recommendation.asset_id == auto_asset.asset_id:
                    recommendation.action = RecommendationAction.SELL
                    recommendation.rationale = (
                        "Projected 12M depreciation exceeds 12%; consider liquidating and reallocating "
                        "to higher-growth assets such as real estate or gold."
                    )

    expected_portfolio_return = ((total_projected / total_current) - 1) if total_current else 0.0
    allocation_is_optimized = all(
        recommendation.action != RecommendationAction.SELL for recommendation in asset_recommendations
    )
    rebalance_suggestion = (
        "Current allocation is balanced under baseline assumptions."
        if allocation_is_optimized
        else "Liquidate selected depreciating assets and reallocate to appreciating/hedging assets."
    )

    return PortfolioRecommendationResponse(
        user_id=request.user_id,
        generated_at=date.today(),
        summary=OptimizationSummary(
            total_current_value=round(total_current, 2),
            projected_total_value_12m=round(total_projected, 2),
            expected_portfolio_return_pct_12m=round(expected_portfolio_return * 100, 2),
            allocation_is_optimized=allocation_is_optimized,
            rebalance_suggestion=rebalance_suggestion,
        ),
        asset_recommendations=asset_recommendations,
    )
