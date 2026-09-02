from fastapi import FastAPI, HTTPException

from app.models.contracts import (
    ChatRequest,
    ChatResponse,
    PortfolioRecommendationResponse,
    PortfolioRequest,
)
from app.services.chat import generate_chat_response
from app.services.optimizer import generate_portfolio_recommendation

app = FastAPI(
    title="Portfolio Analytics & AI Service",
    version="1.0.0",
    description="AI-powered portfolio recommendation and Gen AI chatbot service.",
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


@app.post(
    "/v1/chat",
    response_model=ChatResponse,
)
def chat_completion(payload: ChatRequest) -> ChatResponse:
    try:
        return generate_chat_response(payload)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Chat generation failed: {exc}") from exc
