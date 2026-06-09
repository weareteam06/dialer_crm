# Outbound Dialer Engine

## Architecture

The dialer engine extends the existing CRM, telephony, ARI, Redis, and realtime WebSocket modules.

- `CampaignDialerConfig` controls campaign state, mode, distribution strategy, retry policy, predictive safety values, and cron schedules.
- `DialerEngineService` runs progressive and predictive ticks.
- `LeadDistributionService` selects leads using round robin, least-used-agent, priority, or skill strategy.
- `PredictiveDialerAlgorithm` calculates dynamic dial ratio from available agents, answer rate, abandon rate, average talk time, and safety factor.
- `DialerRealtimeCacheService` stores agent availability and counters in Redis.
- `DialerSchedulerService` runs campaign ticks and cron start/stop checks.
- `DispositionService` records outcomes and schedules retries.

## ER Diagram

```mermaid
erDiagram
  campaigns ||--o| campaign_dialer_configs : configures
  campaigns ||--o{ dialer_attempts : schedules
  campaigns ||--o{ agent_reservations : reserves
  campaigns ||--o{ calls : produces
  leads ||--o{ dialer_attempts : attempted
  leads ||--o{ lead_skills : requires
  leads ||--o{ call_dispositions : dispositioned
  users ||--o{ agent_reservations : reserved
  users ||--o{ agent_skills : has
  users ||--o{ calls : handles
  calls ||--o{ dialer_attempts : created_by
  calls ||--o{ call_dispositions : outcome
```

## Sequence Diagram

```mermaid
sequenceDiagram
  participant Scheduler
  participant Engine
  participant Redis
  participant Distributor
  participant ARI
  participant UI

  Scheduler->>Engine: tick(campaignId)
  Engine->>Redis: read READY agents
  Engine->>Distributor: select lead by strategy
  Engine->>Engine: reserve agent
  Engine->>ARI: originate outbound channel
  ARI-->>Engine: channel id
  Engine->>UI: realtime CALL_STATUS and DIALER_TICK
```

## Dialer Flow Diagram

```mermaid
flowchart TD
  A[Campaign RUNNING] --> B[Load available agents from Redis]
  B --> C{Mode}
  C -->|Progressive| D[Dial one lead per available agent]
  C -->|Predictive| E[Calculate answer rate, abandon rate, AHT]
  E --> F[dialCount = agents * answerRate * safetyFactor]
  F --> G{Abandon rate above limit?}
  G -->|Yes| H[Reduce ratio]
  G -->|No| I[Use dynamic ratio]
  D --> J[Reserve agents]
  H --> J
  I --> J
  J --> K[Select leads]
  K --> L[Originate with ARI]
  L --> M[Store call, attempt, Redis counters]
  M --> N[Publish realtime update]
```

## Deployment Guide

1. Ensure PostgreSQL and Redis are running.
2. Start the backend so Flyway applies `V3__outbound_dialer_engine.sql`.
3. Set agents to `READY` using `/api/agents/{agentId}/state`; this populates Redis availability.
4. Create dialer config for a campaign using `/api/dialer/campaigns`.
5. Enable ARI for real dialing with `ASTERISK_ARI_ENABLED=true`.
6. Start the campaign from the UI or `POST /api/dialer/campaigns/{campaignId}/start`.

## API Summary

- `GET /api/dialer/campaigns`
- `POST /api/dialer/campaigns`
- `POST /api/dialer/campaigns/{campaignId}/start`
- `POST /api/dialer/campaigns/{campaignId}/pause`
- `POST /api/dialer/campaigns/{campaignId}/resume`
- `POST /api/dialer/campaigns/{campaignId}/stop`
- `POST /api/dialer/campaigns/{campaignId}/tick`
- `POST /api/dialer/dispositions`
- `POST /api/dialer/skills/agents`
- `POST /api/dialer/skills/leads`
- `GET /api/dialer/reports/agents`
- `GET /api/dialer/reports/campaigns`
