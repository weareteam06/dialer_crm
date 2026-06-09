# Contact Center CRM API

Base URL: `http://localhost:8088`

Swagger UI is available at `/swagger-ui.html` after the backend starts.

## Authentication

### Login

`POST /api/auth/login`

```json
{
  "username": "admin",
  "password": "Admin@12345"
}
```

### Refresh Token

`POST /api/auth/refresh`

```json
{
  "refreshToken": "token"
}
```

### Logout

`POST /api/auth/logout`

```json
{
  "refreshToken": "token"
}
```

## Users

Admin only.

- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/{id}`
- `POST /api/users/{id}/reset-password`
- `DELETE /api/users/{id}`

## Customers

- `GET /api/customers`
- `POST /api/customers`
- `PUT /api/customers/{id}`
- `DELETE /api/customers/{id}`

```json
{
  "firstName": "Asha",
  "lastName": "Patel",
  "mobile": "9876543210",
  "alternateMobile": "",
  "email": "asha@example.com",
  "city": "Mumbai",
  "state": "Maharashtra",
  "source": "Web",
  "remarks": "Interested in demo"
}
```

## Campaigns

- `GET /api/campaigns`
- `POST /api/campaigns`
- `PUT /api/campaigns/{id}`
- `DELETE /api/campaigns/{id}`

## Leads

- `GET /api/leads`
- `POST /api/leads`
- `PUT /api/leads/{id}`
- `DELETE /api/leads/{id}`

Valid lead statuses: `NEW`, `ASSIGNED`, `CALLBACK`, `INTERESTED`, `NOT_INTERESTED`, `DNC`, `CLOSED`.

```json
{
  "customerId": 1,
  "campaignId": 1,
  "status": "NEW",
  "priority": "MEDIUM",
  "assignedAgentId": 2,
  "followupDate": "2026-06-08T10:30:00Z",
  "notes": "Call after lunch"
}
```

## Agent Dashboard

`GET /api/dashboard/agent`

```json
{
  "totalLeads": 100,
  "assignedLeads": 42,
  "todaysCalls": 12,
  "todaysFollowups": 5
}
```

## Manual Dialing

`POST /api/call/manual`

```json
{
  "phoneNumber": "9876543210"
}
```

```json
{
  "callId": "CALL-uuid",
  "status": "INITIATED"
}
```

## Telephony

Realtime WebSocket: `ws://localhost:8088/ws/realtime`

Messages are JSON:

```json
{
  "type": "CALL_STATUS",
  "payload": {}
}
```

Supported message types include `CALL_STATUS`, `AGENT_STATUS`, `QUEUE_STATUS`, and `ASTERISK_EVENT`.

### Calls

- `GET /api/calls`
- `PUT /api/calls/{id}/status?status=ANSWERED`

Call statuses: `INITIATED`, `RINGING`, `ANSWERED`, `BUSY`, `FAILED`, `NO_ANSWER`, `HANGUP`.

### Asterisk ARI Events

- `GET /api/asterisk/events`

The backend stores these ARI events when ARI is enabled: `ChannelCreated`, `ChannelStateChange`, `Dial`, `BridgeCreated`, `BridgeDestroyed`, `Hangup`, `StasisStart`, `StasisEnd`.

### Recordings

- `GET /api/recordings`
- `POST /api/recordings?callId=1&fileName=call.wav&duration=60`

### Agent State

- `GET /api/agents/states`
- `POST /api/agents/{agentId}/state`

```json
{
  "state": "READY"
}
```

States: `LOGIN`, `READY`, `PAUSED`, `TALKING`, `WRAPUP`, `OFFLINE`.

### Queues

- `GET /api/queues`
- `POST /api/queues`
- `PUT /api/queues/{id}`
- `POST /api/queues/{id}/agents`
- `GET /api/queues/summary`

### Supervisor

- `GET /api/supervisor/live`

### Reports

- `GET /api/reports/agents`
- `GET /api/reports/calls/export?format=csv`
- `GET /api/reports/calls/export?format=excel`
- `GET /api/reports/agents/export`
- `GET /api/reports/campaigns/export`

## Outbound Dialer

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

```json
{
  "campaignId": 1,
  "mode": "PREDICTIVE",
  "distributionStrategy": "SKILL_BASED",
  "maxAttempts": 3,
  "retryDelayMinutes": 60,
  "safetyFactor": 0.85,
  "maxAbandonRate": 0.03,
  "startCron": "0 0 9 * * *",
  "stopCron": "0 0 18 * * *"
}
```

Dispositions: `SALE`, `CALLBACK`, `NO_ANSWER`, `BUSY`, `VOICEMAIL`, `DNC`.

## User Based RBAC

Roles still provide default permissions. Admins can grant additional permissions directly to a user.

- `GET /api/rbac/users/{userId}/permissions`
- `PUT /api/rbac/users/{userId}/permissions`

```json
{
  "permissions": ["DIALER_MANAGE", "SUPERVISOR_VIEW"]
}
```

Permissions: `USER_MANAGE`, `CUSTOMER_READ`, `CUSTOMER_MANAGE`, `LEAD_READ`, `LEAD_MANAGE`, `CAMPAIGN_MANAGE`, `CALL_MANAGE`, `QUEUE_MANAGE`, `SUPERVISOR_VIEW`, `REPORT_VIEW`, `DIALER_MANAGE`, `DISPOSITION_MANAGE`.
