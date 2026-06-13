# Frontend Dashboard (React + Tailwind + Chart.js)

## Run Locally

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## Pages

| Route | Description |
|-------|-------------|
| `/` | Landing page with feature cards |
| `/login`, `/register` | Authentication |
| `/portfolio` | Add / edit / save holdings (JWT required) |
| `/dashboard` | AI Buy / Hold / Sell insights |

## Auth flow

1. Register or sign in on the UI.
2. JWT is stored in `localStorage` as `portfolio_access_token`.
3. Portfolio page calls `GET/PUT /api/v1/portfolio`.
4. Dashboard calls `GET /api/v1/recommendations` with `Authorization: Bearer <token>`.

## Environment

Create `.env` from `.env.example`:

```bash
cp .env.example .env
```

Default gateway URL:

- `VITE_GATEWAY_URL=http://localhost:3000`
