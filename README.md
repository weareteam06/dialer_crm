# Contact Center CRM

Production-ready starter platform for a contact center CRM using Java 17, Spring Boot 3, JWT security, PostgreSQL, Redis, Flyway, React, Vite, TypeScript, Material UI, Axios, Zustand, Docker, and Docker Compose.

## Features

- JWT login, logout, refresh tokens, and role-based access for `ADMIN`, `SUPERVISOR`, and `AGENT`
- User management with create, update, delete, role assignment, and password reset
- Customer CRM module with audit fields and soft delete
- Lead management with status, priority, followups, assignment, and notes
- Campaign management
- Agent dashboard metrics
- Manual dialpad and `POST /api/call/manual`
- Asterisk ARI event ingestion and realtime WebSocket updates
- Call management, recordings, agent state tracking, queue management, supervisor monitoring, and reports
- Vicidial-style outbound dialer with progressive, predictive, retry, skill, disposition, scheduler, Redis counter, and advanced report modules
- User-based RBAC permissions layered on top of ADMIN, SUPERVISOR, and AGENT roles
- Flyway-managed PostgreSQL schema
- Swagger/OpenAPI documentation

## Run With Docker

```bash
docker compose up --build
```

Services:

- Frontend: `http://localhost:5174`
- Backend API: `http://localhost:8088`
- Swagger UI: `http://localhost:8088/swagger-ui.html`
- PostgreSQL: `localhost:5432`
- Redis: `localhost:6379`

Default admin login:

- Username: `admin`
- Password: `Admin@12345`

Change `JWT_SECRET`, `ADMIN_PASSWORD`, and database credentials before production deployment.

## Telephony Configuration

ARI is disabled by default for local development. Enable it when your Asterisk 22 ARI credentials are ready:

```bash
ASTERISK_ARI_ENABLED=true
ASTERISK_ARI_BASE_URL=http://localhost:8088/ari
ASTERISK_ARI_WS_URL=ws://localhost:8088/ari/events
ASTERISK_ARI_USERNAME=asterisk
ASTERISK_ARI_PASSWORD=asterisk
ASTERISK_ARI_APP=contact-center-crm
ASTERISK_RECORDINGS_PATH=/var/spool/asterisk/monitor
```

Realtime frontend updates use `ws://localhost:8088/ws/realtime` in local development.

Existing Vobiz integration can receive call lifecycle updates when enabled:

```bash
VOBIZ_ENABLED=true
VOBIZ_BASE_URL=http://your-vobiz-host
VOBIZ_API_KEY=your-key
```

## Local Backend

```bash
cd backend
mvn spring-boot:run
```

The backend expects PostgreSQL and Redis to be available. Defaults are in `backend/src/main/resources/application.yml`.

## Local Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite proxies `/api` to `http://localhost:8088`.

## Architecture

Backend:

- `entity`: JPA models with audit fields and soft-delete flags
- `repository`: Spring Data repositories
- `dto`: request and response DTOs
- `service`: business logic and transactions
- `controller`: REST API layer
- `security`: JWT filter, token service, user details integration
- `exception`: global exception handling
- `db/migration`: Flyway SQL migrations

Frontend:

- `api`: Axios client and endpoint wrappers
- `store`: Zustand auth store
- `components`: layout, protected routing, reusable table/header
- `pages`: dashboard and module screens

## API Documentation

See [docs/API.md](docs/API.md), [docs/DIALER_ENGINE.md](docs/DIALER_ENGINE.md), or open Swagger UI after starting the backend.
