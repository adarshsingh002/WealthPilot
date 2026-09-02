from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Annotated, Literal, Union

from pydantic import BaseModel, Field, PositiveFloat, conint, field_validator


class AssetClass(str, Enum):
    EQUITY = "equity"
    CRYPTO = "crypto"
    PRECIOUS_METAL = "precious_metal"
    REAL_ESTATE = "real_estate"
    AUTOMOBILE = "automobile"
    CASH = "cash"


class RecommendationAction(str, Enum):
    BUY = "buy"
    HOLD = "hold"
    SELL = "sell"


class BaseAsset(BaseModel):
    asset_id: str = Field(..., description="Unique client-side or DB asset identifier.")
    name: str
    currency: str = Field(default="INR", min_length=3, max_length=3)
    current_value: PositiveFloat

    @field_validator("currency")
    @classmethod
    def normalize_currency(cls, value: str) -> str:
        return value.upper()


class EquityAsset(BaseAsset):
    asset_class: Literal[AssetClass.EQUITY]
    ticker: str
    quantity: PositiveFloat
    annualized_volatility: float = Field(ge=0, le=2)
    expected_annual_return: float = Field(ge=-1, le=5)


class CryptoAsset(BaseAsset):
    asset_class: Literal[AssetClass.CRYPTO]
    symbol: str
    quantity: PositiveFloat
    annualized_volatility: float = Field(ge=0, le=5)
    expected_annual_return: float = Field(ge=-1, le=10)


class PreciousMetalAsset(BaseAsset):
    asset_class: Literal[AssetClass.PRECIOUS_METAL]
    metal_type: Literal["gold", "silver"]
    weight_kg: PositiveFloat = Field(..., description="Metal weight in kilograms.")
    inflation_beta: float = Field(
        default=0.35,
        description="Positive beta means stronger inflation-hedging behavior.",
    )


class RealEstateAsset(BaseAsset):
    asset_class: Literal[AssetClass.REAL_ESTATE]
    address_line: str
    city: str
    postal_code: str
    country_code: str = Field(default="US", min_length=2, max_length=2)
    area_sqft: PositiveFloat

    @field_validator("country_code")
    @classmethod
    def normalize_country_code(cls, value: str) -> str:
        return value.upper()


class AutomobileAsset(BaseAsset):
    asset_class: Literal[AssetClass.AUTOMOBILE]
    make: str
    model: str
    model_year: conint(ge=1950, le=2200)
    mileage_km: float = Field(ge=0)
    purchase_value: PositiveFloat
    purchase_date: date
    annual_depreciation_rate: float = Field(
        default=0.15,
        gt=0,
        lt=1,
        description="Continuous exponential depreciation rate (r).",
    )


class CashAsset(BaseAsset):
    asset_class: Literal[AssetClass.CASH]


AssetUnion = Annotated[
    Union[
        EquityAsset,
        CryptoAsset,
        PreciousMetalAsset,
        RealEstateAsset,
        AutomobileAsset,
        CashAsset,
    ],
    Field(discriminator="asset_class"),
]


class MacroEconomicContext(BaseModel):
    inflation_rate: float = Field(default=0.03, ge=-0.1, le=1)
    market_volatility_index: float = Field(
        default=20, ge=0, description="Proxy similar to VIX levels."
    )
    interest_rate: float = Field(default=0.04, ge=-0.1, le=1)


class PortfolioRequest(BaseModel):
    user_id: str
    snapshot_date: date
    assets: list[AssetUnion] = Field(default_factory=list)
    macro_context: MacroEconomicContext = Field(default_factory=MacroEconomicContext)


class AssetRecommendation(BaseModel):
    asset_id: str
    asset_class: AssetClass
    action: RecommendationAction
    rationale: str
    projected_12m_value: float | None = None
    projected_12m_return_pct: float | None = None


class OptimizationSummary(BaseModel):
    total_current_value: float
    projected_total_value_12m: float
    expected_portfolio_return_pct_12m: float
    allocation_is_optimized: bool
    rebalance_suggestion: str


class PortfolioRecommendationResponse(BaseModel):
    user_id: str
    generated_at: date
    summary: OptimizationSummary
    asset_recommendations: list[AssetRecommendation]


class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "model"]
    content: str


class ChatRequest(BaseModel):
    messages: list[ChatMessage]
    assets: list[dict] = Field(default_factory=list)
    macro_context: dict = Field(default_factory=dict)


class ChatResponse(BaseModel):
    success: bool = True
    reply: str
