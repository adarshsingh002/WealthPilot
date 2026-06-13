from fastapi import FastAPI, HTTPException

from app.models.contracts import PortfolioRecommendationResponse, PortfolioRequest
from app.services.optimizer import generate_portfolio_recommendation

app = FastAPI(
    title="Portfolio ML Service",
    version="1.0.0",
    description="AI-powered baseline portfolio recommendation service.",
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post(
    "/v1/recommendations/portfolio",
    response_model=PortfolioRecommendationResponse,
)
def portfolio_recommendation(payload: PortfolioRequest) -> PortfolioRecommendationResponse:
    try:
        return generate_portfolio_recommendation(payload)
    except Exception as exc:  # pragma: no cover - keeps API behavior explicit
        raise HTTPException(status_code=500, detail=f"Recommendation generation failed: {exc}") from exc
