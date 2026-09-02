# WealthPilot - AI Multi-Asset Portfolio Manager

WealthPilot is a production-grade, microservice-based financial management platform designed for multi-asset portfolio tracking (real estate, automobiles, precious metals, equity, crypto, and cash), 12-month mathematical value projections, algorithmic rebalancing recommendations, and real-time financial assistance powered by Generative AI (Google Gemini).

---

## 🏛️ System Architecture

The application is structured into decoupled microservices orchestrated via Docker Compose:

```mermaid
graph TD
    Client[Frontend App<br/>React 18 + Vite] -->|REST / JWT Auth| Gateway[Node Gateway API<br/>Express + TypeScript]
    Gateway -->|User Auth & Portfolio Persistence| DB[(MongoDB 7<br/>users & snapshots)]
    Gateway -->|POST /v1/recommendations/portfolio| ML[Python ML Engine<br/>FastAPI + Pydantic]
    Gateway -->|POST /v1/chat| Gemini[Google Gemini API<br/>gemini-2.5-flash + Grounding]
```

### Data Flow Sequence

```mermaid
sequenceDiagram
    participant User as User / Browser
    participant Frontend as Frontend (React UI)
    participant Gateway as Node Gateway (Express)
    participant DB as MongoDB
    participant ML as Python ML Service (FastAPI)
    participant Gemini as Google Gemini 2.5 Flash

    User->>Frontend: Register / Login
    Frontend->>Gateway: POST /api/v1/auth/login
    Gateway->>DB: Verify Credentials
    DB-->>Gateway: User Record
    Gateway-->>Frontend: JWT Access Token

    User->>Frontend: Update Holdings & Macro Context
    Frontend->>Gateway: PUT /api/v1/portfolio
    Gateway->>DB: Save Snapshot

    User->>Frontend: Request Portfolio Insights
    Frontend->>Gateway: GET /api/v1/recommendations
    Gateway->>DB: Fetch Latest Snapshot
    Gateway->>ML: POST /v1/recommendations/portfolio
    ML->>ML: Run Valuation & Rebalance Analytics
    ML-->>Gateway: Portfolio Recommendation JSON
    Gateway-->>Frontend: Recommendations & Projected Yield

    User->>Frontend: Chat with WealthPilot AI
    Frontend->>Gateway: POST /api/v1/chat (Prompt + Context)
    Gateway->>Gemini: generateContent (with Portfolio Context + Google Search)
    Gemini-->>Gateway: AI Financial Insights
    Gateway-->>Frontend: Response Payload
```

---

## 📦 Microservices & Components

| Component | Technology Stack | Primary Responsibilities |
| :--- | :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, CSS (Glassmorphism) | User authentication, portfolio asset editor, dashboard visualizations, interactive insights, and Gen AI chatbot interface. |
| **Node Gateway** | Node.js, Express, TypeScript, MongoDB Driver | JWT authentication middleware, API routing, MongoDB data persistence, request orchestration, and Gemini AI integration. |
| **Python ML Engine** | Python 3.11+, FastAPI, Pydantic | Quantitative asset projections, continuous depreciation modeling, inflation-beta hedge calculations, and portfolio rebalancing logic. |
| **Database** | MongoDB 7 | Secure storage of hashed user credentials and historical portfolio snapshots. |

---

## 🧮 Financial & Quantitative Analytics Models

The recommendation engine ([python-ml-service/app/services/optimizer.py](file:///Users/adarshsingh/Assets/python-ml-service/app/services/optimizer.py)) uses mathematical modeling to compute 12-month projections and portfolio rebalancing suggestions:

### 1. Automobile Continuous Depreciation Model
Computes value loss over a 12-month horizon using continuous exponential decay:
\[
V(t) = V_0 \cdot e^{-r \cdot t} \quad \text{where } t = 1.0 \text{ year}
\]
* **Decision Logic**: If projected annual depreciation exceeds **12%** (\(\text{return} < -0.12\)) and alternative appreciating assets exist, the asset action is flagged as **`SELL`** with a recommendation to reallocate capital into appreciating assets (e.g., real estate or gold).

### 2. Location-Based Real Estate Appreciation Model
Applies localized historical growth models to estimate property value:
\[
V_{12m} = V_0 \cdot (1 + g_{\text{location}})
\]
* **Growth Matrix**: Mumbai (9%), Bangalore (8%), New York (6%), San Francisco (5%), London (4.5%), Default (4%).
* **Decision Logic**: Assigns **`BUY`** if annual growth rate \(g \ge 6\%\), otherwise **`HOLD`**.

### 3. Precious Metals Inflation-Beta & Volatility Hedge Model
Models precious metal appreciation based on macroeconomic context:
\[
\text{Expected Growth} = \min\left(0.20, \, \max\left(-0.05, \, \text{Inflation Rate} \times \beta_{\text{metal}} + \text{Volatility Premium}\right)\right)
\]
* **Volatility Premium**: Active when Market Volatility Index (\(\text{VIX} > 20\)):
  \[
  \text{Volatility Premium} = \max\left(0, (\text{VIX} - 20) \times 0.0015\right)
  \]
* **Decision Logic**: Assigns **`BUY`** if projected 12-month growth \(> 3\%\), otherwise **`HOLD`**.

### 4. Portfolio Rebalancing & Optimization Metric
Aggregates overall projected value and determines total return %:
\[
\text{Portfolio Return \%} = \left( \frac{\sum V_{12m}}{\sum V_0} - 1 \right) \times 100
\]
* If any asset triggers a `SELL` recommendation, `allocation_is_optimized` returns `false`, prompting a rebalancing suggestion.

---

## 🤖 Generative AI Chatbot Integration

WealthPilot includes an AI financial assistant (`WealthPilot AI`) integrated via the gateway ([node-gateway/src/routes/chat.ts](file:///Users/adarshsingh/Assets/node-gateway/src/routes/chat.ts)):

* **LLM Engine**: `gemini-2.5-flash` via Google Generative AI REST API.
* **Context Injection**: Each user message is automatically contextualized with the user's normalized live holdings and macroeconomic parameters in the system instruction.
* **Google Search Grounding**: Enabled via Gemini `googleSearch` tool for real-time market queries (e.g., live stock prices, gold rates, crypto trends).
* **Fallback Mode**: If `GEMINI_API_KEY` is not provided in environment variables, the system gracefully falls back to a rule-based mock assistant.

---

## 🚀 Quick Start (Docker Compose)

### Prerequisites
* Docker & Docker Compose installed.

### 1. Launch All Services
```bash
docker compose up --build
```

### 2. Access Web Application & Services
* **Frontend UI**: [http://localhost:5173](http://localhost:5173)
* **Node Gateway API**: `http://localhost:3000`
* **Python ML Service**: `http://localhost:8000`
* **MongoDB**: `localhost:27017`

---

## 💻 Manual Local Development

If you prefer running services outside Docker:

### 1. MongoDB Database
Start MongoDB locally on port `27017`:
```bash
mongod --dbpath /path/to/data
```

### 2. Python ML Service
```bash
cd python-ml-service
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### 3. Node Gateway
```bash
cd node-gateway
npm install

export MONGO_URI="mongodb://localhost:27017"
export MONGO_DB_NAME="portfolio_manager"
export ML_SERVICE_URL="http://localhost:8000"
export JWT_SECRET="your-jwt-secret"
export GEMINI_API_KEY="your-gemini-api-key" # Optional

npm run dev
```

### 4. Frontend
```bash
cd frontend
npm install
npm run dev
```

---

## 🔑 REST API Reference

### Authentication Endpoints

#### Register User
`POST /api/v1/auth/register`
```json
{
  "email": "user@example.com",
  "password": "Password123",
  "full_name": "John Doe"
}
```

#### Login User
`POST /api/v1/auth/login`
```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```
*Returns:* `{ "access_token": "<jwt>", "token_type": "Bearer" }`

---

### Portfolio & Analytics Endpoints (JWT Required)

#### Fetch Current Portfolio
`GET /api/v1/portfolio`
*Headers:* `Authorization: Bearer <token>`

#### Update Portfolio & Macro Settings
`PUT /api/v1/portfolio`
*Headers:* `Authorization: Bearer <token>`
```json
{
  "macro_context": {
    "inflation_rate": 0.05,
    "market_volatility_index": 22.5
  },
  "assets": [
    {
      "asset_id": "ast_01",
      "asset_class": "real_estate",
      "name": "Mumbai Apartment",
      "current_value": 15000000,
      "city": "mumbai"
    },
    {
      "asset_id": "ast_02",
      "asset_class": "automobile",
      "name": "Sedan",
      "current_value": 1200000,
      "annual_depreciation_rate": 0.15
    }
  ]
}
```

#### Generate Rebalance Recommendations
`GET /api/v1/recommendations`
*Headers:* `Authorization: Bearer <token>`

#### Chat with WealthPilot AI
`POST /api/v1/chat`
*Headers:* `Authorization: Bearer <token>`
```json
{
  "messages": [
    { "role": "user", "content": "Should I sell my sedan and buy gold?" }
  ]
}
```

---

### Health Checks
```bash
curl http://localhost:8000/health
curl http://localhost:3000/health
```

---

## ⚙️ Environment Variables

### Node Gateway (`node-gateway`)
| Variable | Description | Default in Compose | Required |
| :--- | :--- | :--- | :---: |
| `PORT` | Listening port for Gateway API | `3000` | No |
| `MONGO_URI` | MongoDB connection string | `mongodb://mongodb:27017` | Yes |
| `MONGO_DB_NAME` | MongoDB database name | `portfolio_manager` | No |
| `ML_SERVICE_URL` | Internal Python ML service URL | `http://python-ml-service:8000` | Yes |
| `JWT_SECRET` | Secret key for signing auth tokens | *(Set in compose)* | Yes |
| `JWT_EXPIRES_IN` | JWT token validity duration | `24h` | No |
| `FRONTEND_ORIGIN` | Allowed CORS origin | `http://localhost:5173` | No |
| `GEMINI_API_KEY` | Google Gemini API key for Gen AI chat | *(Optional)* | No |

### Python ML Service (`python-ml-service`)
| Variable | Description | Default | Required |
| :--- | :--- | :--- | :---: |
| `PYTHONUNBUFFERED` | Prevents Python log buffering | `1` | No |

---

## 🔒 Security & Production Hardening

- **JWT Secrets**: Replace default `JWT_SECRET` with a 256-bit cryptographically secure string in secret management tools (AWS Secrets Manager, HashiCorp Vault).
- **Internal Service Isolation**: In production, restrict `python-ml-service` to internal network access only (do not expose port `8000` publicly).
- **Rate Limiting**: Enforce rate limiting on `/api/v1/auth/login` and `/api/v1/chat` endpoints.
- **Database Indexing**: Create unique compound indexes on `users.email` and `portfolio_snapshots(user_id, snapshot_date)`.
