# AI Multi-Asset Portfolio Manager (Foundational Setup)

This repository contains a production-grade starter for:

- `python-ml-service`: FastAPI + Pydantic recommendation engine
- `node-gateway`: Express + TypeScript API gateway with JWT auth
- `frontend`: React dashboard with login/register
- MongoDB persistence for users and portfolio snapshots

## Quick Start (Docker Compose)

### 1) Start all services

```bash
docker compose up --build
```

Services:

- MongoDB: `localhost:27017`
- Python ML service: `http://localhost:8000`
- Node gateway: `http://localhost:3000`
- Frontend: `http://localhost:5173`

### 2) Use the app

1. Open `http://localhost:5173` — explore the **landing page** and feature cards
2. **Register** (password min 8 chars) or sign in
3. Go to **My Portfolio** to add / update assets and macro settings, then **Save**
4. Go to **Insights** and click **Analyze Portfolio**

Registration automatically creates a starter portfolio you can edit.

### 3) Auth API (curl)

**Register**

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"MyPass1234","full_name":"Your Name"}'
```

**Login**

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"MyPass1234"}'
```

**Portfolio (JWT required)**

```bash
TOKEN="<access_token from login>"
curl http://localhost:3000/api/v1/portfolio -H "Authorization: Bearer $TOKEN"
curl -X PUT http://localhost:3000/api/v1/portfolio \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d @examples/portfolio-request.json
```

**Recommendations (JWT required)**

```bash
curl http://localhost:3000/api/v1/recommendations -H "Authorization: Bearer $TOKEN"
```

### 4) Health checks

```bash
curl http://localhost:8000/health
curl http://localhost:3000/health
```

## Environment Variables

### Node Gateway

- `PORT` (default: `3000`)
- `MONGO_URI` (default in compose: `mongodb://mongodb:27017`)
- `MONGO_DB_NAME` (default: `portfolio_manager`)
- `ML_SERVICE_URL` (default in compose: `http://python-ml-service:8000`)
- `JWT_SECRET` (required — change in production)
- `JWT_EXPIRES_IN` (default: `24h`)
- `FRONTEND_ORIGIN` (default: `http://localhost:5173`)

### Python ML Service

No required env variables for this baseline.

## Reset database (after schema/auth changes)

```bash
docker compose down -v
docker compose up --build
```

## Notes for Production Hardening

- Replace default `JWT_SECRET` with a strong secret from a secrets manager.
- Add refresh tokens and token revocation if needed.
- Rate-limit `/api/v1/auth/login`.
- Keep ML service internal-only; only gateway should call it.
