# Oddsly — Betting Platform

Betting platform for sports and real-life events. Users register, get a starting balance of **10.00 BYN** and
place one bet per event. Odds are not set by a bookmaker — they are derived from the money staked on each outcome
and change with every bet. A bet locks the odd shown at that moment and a winning bet pays `stake × locked odd`.

| Layer    | Stack                                                                                     |
|----------|-------------------------------------------------------------------------------------------|
| Backend  | .NET 8 Web API, C#, EF Core 8 (code-first), PostgreSQL, JWT bearer auth, Swagger          |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, shadcn/ui-style components (Radix), React Router, Axios, TanStack Query, Sonner |
| Tests    | xUnit (odds and settlement logic)                                                         |

---

## Repository layout

```
.
├── backend/
│   ├── BettingPlatform.sln
│   ├── src/
│   │   ├── BettingPlatform.Domain/          # Entities and enums, no dependencies
│   │   ├── BettingPlatform.Application/     # DTOs, service interfaces + implementations, odds calculator
│   │   ├── BettingPlatform.Infrastructure/  # EF Core DbContext, configurations, migrations, repositories, JWT, BCrypt
│   │   └── BettingPlatform.Api/             # Controllers, auth setup, exception handling, Program.cs
│   └── tests/
│       └── BettingPlatform.Tests/           # Unit tests
├── frontend/
│   └── src/
│       ├── api/          # Axios client + interceptors, typed endpoints, query hooks
│       ├── auth/         # Auth context/provider, route guards
│       ├── components/   # ui/ primitives, layout, events, admin
│       ├── pages/        # Route-level pages
│       └── lib/          # Formatting, session storage, helpers
└── docker-compose.yml    # Full stack: PostgreSQL + API + nginx-served frontend
```

Dependencies point inwards: `Api → Infrastructure → Application → Domain`. Controllers are thin and delegate to
application services; services depend only on repository and security abstractions that Infrastructure implements.

---

## Quick start (Docker)

The whole stack — PostgreSQL, API and frontend — runs with a single command:

```bash
docker compose up --build
```

| Service  | URL                                  |
|----------|--------------------------------------|
| Web app  | http://localhost:8080                |
| API      | http://localhost:5080                |
| Swagger  | http://localhost:5080/swagger        |
| Database | `localhost:5433` (bound to 127.0.0.1) |

Sign in as `admin` / `Admin123!` to manage events. The frontend container is nginx serving the production build and
proxying `/api` to the API container; data is kept in the `pgdata` volume.

Settings can be overridden with environment variables or a `.env` file next to `docker-compose.yml`:

| Variable                                   | Default                         |
|--------------------------------------------|---------------------------------|
| `WEB_PORT` / `API_PORT` / `POSTGRES_PORT`  | `8080` / `5080` / `5433`        |
| `POSTGRES_USER` / `POSTGRES_PASSWORD`      | `postgres` / `postgres`         |
| `JWT_SECRET`                               | development placeholder — **set it for any shared deployment** |
| `ADMIN_USERNAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin` / `admin@betting.local` / `Admin123!` |
| `SEED_DEMO_DATA`                           | `true`                          |
| `SWAGGER_ENABLED`                          | `true`                          |

Useful commands:

```bash
docker compose down        # stop
docker compose down -v     # stop and wipe the database
docker compose logs -f api # follow API logs
```

---

## Prerequisites (local development)

- [.NET SDK 8.0](https://dotnet.microsoft.com/download)
- [Node.js 20.19+](https://nodejs.org/) (22 LTS or newer recommended) and npm
- PostgreSQL 14+ — either a local installation or Docker

---

## Getting started

### 1. Database

Using Docker (database only):

```bash
docker compose up -d postgres
```

This starts PostgreSQL 17 on `localhost:5433` with database `betting_platform`, user `postgres`, password
`postgres`. Point the API at it by changing `Port=5432` to `Port=5433` in `appsettings.Development.json`, or by
setting `ConnectionStrings__Default`.

Using a local PostgreSQL installation: make sure a `postgres` user exists with the password configured in
`backend/src/BettingPlatform.Api/appsettings.Development.json` (or change the connection string). The database
itself is created automatically.

### 2. Backend

```bash
cd backend
dotnet restore
dotnet run --project src/BettingPlatform.Api --launch-profile http
```

- API: http://localhost:5080
- Swagger UI: http://localhost:5080/swagger
- Health check: http://localhost:5080/health

On startup the API applies pending EF Core migrations and seeds:

- an administrator account (Development only, see `Seed:Admin` in `appsettings.Development.json`):
  login `admin` / `admin@betting.local`, password `Admin123!`
- demo data (Development and Docker, `Seed:DemoData`) — see [Demo data](#demo-data)

### Demo data

When `Seed:DemoData` is enabled and the database has no events, the API creates 12 players, 11 events
(3 settled, 8 live) with bets and comments. Bets are replayed against the real rules: every player starts with
10.00 BYN, stakes are debited, and settled events are paid out with the same odds calculator the API uses.

All demo players share the password **`Demo123!`**:

| Login (username) | Email                |
|------------------|----------------------|
| `alex`           | `alex@demo.local`    |
| `maria`          | `maria@demo.local`   |
| `dmitry`         | `dmitry@demo.local`  |
| `olga`           | `olga@demo.local`    |
| `ivan`           | `ivan@demo.local`    |
| `katya`          | `katya@demo.local`   |
| `sergey`         | `sergey@demo.local`  |
| `anna`           | `anna@demo.local`    |
| `pavel`          | `pavel@demo.local`   |
| `elena`          | `elena@demo.local`   |
| `nikita`         | `nikita@demo.local`  |
| `vera`           | `vera@demo.local`    |

Scenarios worth looking at:

- **Champions League Final** — pool 14 BYN: Real Madrid 7 → 2.00×, Arsenal 0.5 → 28.00×. A 10 BYN bet on
  Arsenal now locks 28.00× and pays 280 BYN if Arsenal wins. Every bet in the list shows the odd it locked.
- **Best Picture** — *Documentary* has no bets, so it shows the 1.10× minimum.
- **Season opener** (settled) — `olga` bet 1 BYN on Dinamo at 3.00× and received 3.00; `alex` bet earlier,
  when Dinamo had no stakes yet, so his bet locked the 1.10× minimum and he got 3.30.
- **New iPhone** (settled) — `anna` locked 2.50× and turned 3 BYN into 7.50.
- **First snow** (settled) — nobody backed the winner, so every bet was lost.
- **Minsk Half Marathon** (cancelled) — the race was called off, all three stakes were refunded.
- **Rain this Saturday** — no bets at all, every outcome at 1.10×.

Demo data is only inserted into an empty database. To regenerate it with Docker run `docker compose down -v`
followed by `docker compose up --build`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The Vite dev server proxies `/api` to `http://localhost:5080`, so no CORS setup is
needed during development.

### Running tests

```bash
cd backend
dotnet test
```

---

## Configuration

Backend settings live in `appsettings.json` / `appsettings.{Environment}.json` and can be overridden with
environment variables (`__` as the section separator).

| Key                           | Description                                         | Example (env var)                                  |
|-------------------------------|-----------------------------------------------------|----------------------------------------------------|
| `ConnectionStrings:Default`   | PostgreSQL connection string                        | `ConnectionStrings__Default="Host=db;Database=..."` |
| `Jwt:Secret`                  | HMAC-SHA256 signing key, **min. 32 characters**     | `Jwt__Secret=...`                                  |
| `Jwt:Issuer` / `Jwt:Audience` | Token issuer / audience                             | `Jwt__Issuer=BettingPlatform`                      |
| `Jwt:ExpiresInMinutes`        | Token lifetime (default 1440)                       | `Jwt__ExpiresInMinutes=120`                        |
| `Seed:ApplyMigrations`        | Run migrations on startup (default `true`)          | `Seed__ApplyMigrations=false`                      |
| `Seed:DemoData`               | Insert demo events into an empty database           | `Seed__DemoData=true`                              |
| `Seed:Admin:*`                | Admin account created on startup if missing         | `Seed__Admin__Email=...`, `Seed__Admin__Password=...` |
| `Cors:AllowedOrigins`         | Origins allowed to call the API directly            | `Cors__AllowedOrigins__0=https://app.example.com`  |
| `Swagger:Enabled`             | Expose Swagger outside Development                  | `Swagger__Enabled=true`                            |
| `ReverseProxy:TerminatesTls`  | Skip HTTPS redirection/HSTS when TLS ends at a proxy | `ReverseProxy__TerminatesTls=true`                |

> The JWT secret and admin password in `appsettings.Development.json` are for local development only. Provide real
> values through environment variables or a secret store in any other environment.

Frontend (`frontend/.env`, see `.env.example`):

| Variable                | Description                                                                 |
|-------------------------|-----------------------------------------------------------------------------|
| `VITE_API_URL`          | Absolute API origin for production builds. Empty → relative `/api` (proxy). |
| `VITE_API_PROXY_TARGET` | Target of the dev-server proxy (default `http://localhost:5080`).           |

### Migrations

Migrations live in `BettingPlatform.Infrastructure/Persistence/Migrations`. The `dotnet-ef` tool is pinned in the
local tool manifest:

```bash
cd backend
dotnet tool restore
dotnet ef migrations add <Name> -p src/BettingPlatform.Infrastructure -s src/BettingPlatform.Api -o Persistence/Migrations
dotnet ef database update      -p src/BettingPlatform.Infrastructure -s src/BettingPlatform.Api
```

---

## Domain rules

### Accounts and roles

- Registration creates a `User` with a balance of **10.00 BYN**.
- `Admin` creates events, adds outcomes, resolves or cancels events. Admins cannot place bets.
- `User` browses events, places bets and writes comments.
- Usernames are unique case-insensitively (ICU collation), emails are normalised to lower case.

### Betting

- One bet per user per event — enforced by the service and by a unique index on `(UserId, EventId)`.
- The stake must be positive, have at most two decimal places and not exceed the current balance.
- The stake is debited with a single conditional `UPDATE ... WHERE Balance >= amount`, so parallel requests cannot
  overdraw an account. A `CHECK (Balance >= 0)` constraint backs this up.
- Bet placement takes a `FOR SHARE` lock on the event row; resolution's `UPDATE` waits for in-flight bets, so no bet
  can slip in after the final pool has been computed.

### Dynamic odds

```
odd(X) = total amount staked on the event / total amount staked on outcome X
```

The odd is rounded to two decimals and never goes below **1.10×**. The same minimum applies when an outcome has
no stakes yet (avoids division by zero), so every winning bet earns at least 10%.

### Locked odds

- When a bet is placed, the current odd of the chosen outcome (before the new stake is added) is stored in
  `Bets.Odd`. Later bets move the odds for everyone else but never change an existing bet.
- The client sends the odd it displayed as `expectedOdd`. If the odd has moved in the meantime the bet is rejected
  with `409 Conflict` and the player sees the new value before trying again.
- Payouts are not limited to the event pool: a long shot at 28.00× pays 28 times the stake even if the pool is
  smaller. The platform covers the difference.

### Resolution

`POST /api/events/{id}/resolve` closes the event in a single transaction and:

1. marks the event closed and stores `WinningOutcomeId` (fails with `409` if it was already closed);
2. credits every winning bet with `amount × lockedOdd`, rounded to the cent;
3. sets the payout of every losing bet to `0`.

The payout of each bet is stored in `Bets.Payout`.

### Cancellation

`POST /api/events/{id}/cancel` closes an open event without a winner (`IsCancelled = true`) and refunds every
stake to its owner in the same transaction (`Payout = Amount`). It works for events with and without bets; events
are never deleted, so the betting history stays intact.

---

## API reference

All endpoints are prefixed with `/api`. Errors are returned as RFC 7807 `ProblemDetails`.

| Method | Route                                  | Auth          | Description                                                     |
|--------|----------------------------------------|---------------|-----------------------------------------------------------------|
| POST   | `/auth/register`                       | —             | Create an account, returns JWT + profile                        |
| POST   | `/auth/login`                          | —             | Login with username **or** email, returns JWT + profile         |
| GET    | `/auth/me`                             | User/Admin    | Current profile and balance                                     |
| GET    | `/events?status=All\|Open\|Closed`     | —             | Events with total pool and live odds per outcome                |
| GET    | `/events/{id}`                         | —             | Event with outcomes, bets, comments (and `myBet` when signed in)|
| POST   | `/events`                              | Admin         | Create event with at least two outcomes                         |
| PUT    | `/events/{id}`                         | Admin         | Update title/description of an open event                       |
| POST   | `/events/{id}/outcomes`                | Admin         | Add an outcome to an open event                                 |
| POST   | `/events/{id}/resolve`                 | Admin         | Close the event, set the winner, pay out                        |
| POST   | `/events/{id}/cancel`                  | Admin         | Cancel an open event and refund every stake                     |
| POST   | `/events/{id}/comments`                | User/Admin    | Add a comment                                                   |
| POST   | `/bets`                                | User          | Place a bet `{ eventId, outcomeId, amount, expectedOdd? }`      |
| GET    | `/bets/my`                             | User/Admin    | Bets of the current user                                        |
| GET    | `/stats/popular-events?take=5`         | —             | Top events by total staked, then by number of bets              |
| GET    | `/stats/leaderboard?take=10`           | —             | Top players by total winnings from correct bets                 |

Example:

```bash
TOKEN=$(curl -s -X POST http://localhost:5080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"login":"admin","password":"Admin123!"}' | jq -r .token)

curl -X POST http://localhost:5080/api/events \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"title":"Who wins the derby?","description":"Regular time only","outcomes":["Home","Draw","Away"]}'
```

---

## Database schema

| Table      | Columns                                                                                     |
|------------|---------------------------------------------------------------------------------------------|
| `Users`    | `Id`, `Username` (unique, case-insensitive), `Email` (unique), `PasswordHash`, `Role`, `Balance` numeric(18,2) default 10.00, `CreatedAt` |
| `Events`   | `Id`, `Title`, `Description`, `CreatedAt`, `IsClosed`, `ClosedAt`, `WinningOutcomeId` → `Outcomes` (nullable) |
| `Outcomes` | `Id`, `EventId` → `Events`, `Title` (unique per event)                                      |
| `Bets`     | `Id`, `UserId` → `Users`, `EventId` → `Events`, `OutcomeId` → `Outcomes`, `Amount` numeric(18,2) > 0, `Payout`, `CreatedAt`; unique `(UserId, EventId)` |
| `Comments` | `Id`, `UserId` → `Users`, `EventId` → `Events`, `Text`, `CreatedAt`                          |

---

## Frontend notes

- The JWT is kept in `localStorage` and attached to every request by an Axios request interceptor. A `401` on any
  authenticated call clears the session and returns the user to the sign-in flow.
- Event details poll every 5 seconds, so odds and pools update while the page is open. The bet form shows the odd the
  outcome would have *after* your stake is added, and the resulting potential payout.
- The balance is refreshed in the background and immediately after placing a bet.
- Production build: `npm run build` (output in `frontend/dist`). Serve it behind the same origin as the API or set
  `VITE_API_URL` and add the frontend origin to `Cors:AllowedOrigins`.
