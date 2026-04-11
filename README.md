# CargoFlow — Frontend

A web interface for the [CargoFlow logistics API](https://github.com/qqrayzqq/CargoFlow.git), built as a portfolio companion to the backend project. The goal was to have a real, functional UI to interact with the API — demonstrate the full feature set visually rather than through GraphQL playground alone.

> The primary focus of this project is the **backend**. The frontend exists to make the system usable end-to-end.

---

## Backend Repository

> [github.com/qqrayzqq/CargoFlow](https://github.com/qqrayzqq/CargoFlow.git)

All business logic, security, database, and GraphQL API live there.

---

## What it covers

The interface maps 1:1 to the backend API capabilities:

| Area | What you can do |
|---|---|
| **Auth** | Register, log in, JWT stored and sent on every request |
| **Shipments** | Create a shipment with addresses and parcels, view list, open details |
| **Tracking** | Look up any shipment by tracking number — no login required |
| **Timeline** | Shipment event history with status progression |
| **Price** | See calculated shipping cost (distance × weight × fragile surcharge) |
| **Admin panel** | Manage all shipments, assign carriers, update status |
| **Users** | View all users, see their shipments, deactivate/activate accounts |
| **Carriers** | View and manage carrier list |
| **Profile** | Edit own account details |

---

## Role-based UI

Access and available actions depend on the role returned by the backend:

```
SHIPPER   — own shipments only, tracking, create new
MANAGER   — all shipments, carrier assignment, user shipment view
ADMIN     — everything above + user activation/deactivation
```

Sidebar navigation, action buttons, and page access are all gated by role — mirrors the same hierarchy the backend enforces.

---

## Shipment Status Flow

Status transitions are validated on the frontend — only valid next states are shown in dropdowns:

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> PICKED_UP
    PICKED_UP --> IN_TRANSIT
    IN_TRANSIT --> AT_HUB
    AT_HUB --> OUT_FOR_DELIVERY
    OUT_FOR_DELIVERY --> DELIVERED
    OUT_FOR_DELIVERY --> FAILED_ATTEMPT
    FAILED_ATTEMPT --> OUT_FOR_DELIVERY
    FAILED_ATTEMPT --> RETURNED

    CREATED --> CANCELLED
    PICKED_UP --> CANCELLED
    IN_TRANSIT --> CANCELLED
    AT_HUB --> CANCELLED
    OUT_FOR_DELIVERY --> CANCELLED
    FAILED_ATTEMPT --> CANCELLED

    DELIVERED --> [*]
    CANCELLED --> [*]
    RETURNED --> [*]
```

---

## How it connects to the backend

```mermaid
graph LR
    Browser -->|HTTP| Next[Next.js]
    Next -->|proxy /api/graphql| Backend[CargoFlow API<br/>Spring Boot + GraphQL]
    Backend --> PostgreSQL[(PostgreSQL)]
    Backend --> Elasticsearch[(Elasticsearch)]
```

All API calls go through a `/api/graphql` proxy — JWT token is attached automatically on every request.

---

## Getting Started

**Prerequisites:** Node.js 20+, running [CargoFlow backend](https://github.com/qqrayzqq/CargoFlow.git)

```bash
git clone https://github.com/qqrayzqq/cargoflow-frontend.git
cd cargoflow-frontend
npm install
```

Create `.env.local`:
```env
NEXT_PUBLIC_GRAPHQL_URL=http://localhost:8080/graphql
```

```bash
npm run dev
# → http://localhost:3000
```
