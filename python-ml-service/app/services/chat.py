from __future__ import annotations

import json
import os

import requests

from app.models.contracts import ChatRequest, ChatResponse


def generate_chat_response(request: ChatRequest) -> ChatResponse:
    gemini_api_key = os.getenv("GEMINI_API_KEY")

    system_instruction = (
        "You are WealthPilot AI, an intelligent personal finance assistant for Indian investors. "
        "The user's current portfolio assets (amounts in INR, metal weights in kg) are:\n"
        f"{json.dumps(request.assets, indent=2)}\n\n"
        "Current macroeconomic settings:\n"
        f"{json.dumps(request.macro_context, indent=2)}\n\n"
        "Provide clear, professional, and actionable financial insights. Clear any doubts about assets, "
        "explain buy/sell/hold patterns, and rebalance suggestions. If the user asks for live updates "
        "(like stock prices, gold rates, crypto prices, etc.), use the Google Search tool to answer. "
        "Keep response formatting clean and use Markdown."
    )

    if not gemini_api_key:
        # Fallback/Mock Mode if no GEMINI_API_KEY is configured
        last_user_msg = request.messages[-1].content if request.messages else ""
        if any(w in last_user_msg.lower() for w in ["portfolio", "asset", "own", "value"]):
            total = sum(a.get("current_value", 0) for a in request.assets)
            reply = (
                f"You currently own **{len(request.assets)} assets** with a total portfolio value of "
                f"**₹{total:,.0f}**. Your holdings include:\n"
                + "\n".join(
                    f"- **{a.get('name', 'Asset')}** ({a.get('asset_class', 'General')}): ₹{a.get('current_value', 0):,.0f}"
                    for a in request.assets
                )
                + "\n\n*(Note: Set `GEMINI_API_KEY` in environment variables to enable real-time Gen AI chat)*"
            )
        elif any(w in last_user_msg.lower() for w in ["buy", "sell", "hold", "rebalance"]):
            reply = (
                "Looking at your assets, we recommend **holding** appreciating property (real estate) and physical gold, "
                "and considering **liquidating** high-depreciation vehicles to reallocate into equities.\n\n"
                "*(Note: Set `GEMINI_API_KEY` in environment variables to enable real-time Gen AI chat)*"
            )
        else:
            reply = (
                "Hello! I am WealthPilot AI powered by Python FastAPI. I can answer questions about your holdings, "
                "explain buy/sell/hold recommendations, or provide live market updates.\n\n"
                "*To enable live AI answers, please configure the `GEMINI_API_KEY` environment variable in your `docker-compose.yml`.*"
            )

        return ChatResponse(success=True, reply=reply)

    # Call Gemini REST API with Google Search Grounding
    gemini_url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={gemini_api_key}"
    )

    contents = [
        {
            "role": "model" if m.role == "assistant" else m.role,
            "parts": [{"text": m.content}],
        }
        for m in request.messages
    ]

    payload = {
        "contents": contents,
        "systemInstruction": {
            "parts": [{"text": system_instruction}],
        },
        "tools": [
            {
                "googleSearch": {},
            }
        ],
    }

    try:
        res = requests.post(
            gemini_url,
            json=payload,
            headers={"Content-Type": "application/json"},
            timeout=15,
        )
        res.raise_for_status()
        data = res.json()

        reply_text = (
            data.get("candidates", [{}])[0]
            .get("content", {})
            .get("parts", [{}])[0]
            .get("text", "I apologize, but I could not formulate a response.")
        )
        return ChatResponse(success=True, reply=reply_text)
    except Exception as exc:
        return ChatResponse(
            success=False,
            reply=f"Failed to fetch Gen AI response from Python service: {exc}",
        )
