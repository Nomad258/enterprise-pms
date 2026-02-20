# Property Management System - System Architecture

## Executive Summary

This document defines the enterprise-grade architecture for a multi-tenant Property Management System (PMS) designed for professional hospitality operators. The system supports hotels, serviced apartments, mixed-use buildings, residences, and property portfolios at scale.

---

## 1. Architectural Principles

### 1.1 Core Tenets
- **Cloud-Native**: Built for containerized deployment with horizontal scaling
- **API-First**: All functionality exposed via REST and GraphQL APIs
- **Multi-Tenant**: Row-level tenant isolation with schema-per-tenant option for enterprise clients
- **Event-Driven**: Async processing via message queues for scalability
- **Zero-Trust Security**: Every request authenticated and authorized
- **Observability**: Full logging, metrics, and distributed tracing

### 1.2 Quality Attributes
| Attribute | Target | Implementation |
|-----------|--------|----------------|
| Availability | 99.99% | Multi-AZ deployment, auto-failover |
| Latency (p95) | < 200ms | Caching, CDN, query optimization |
| Throughput | 10K RPS | Horizontal scaling, connection pooling |
| Data Durability | 99.999999999% | Multi-region replication, point-in-time recovery |
| RTO | < 15 minutes | Automated failover, hot standby |
| RPO | < 5 minutes | Continuous replication |

---

## 2. High-Level Architecture

### 2.1 Logical Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              CLIENT LAYER                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  Web App (React)    │    Mobile Apps    │    Partner APIs    │    IoT       │
│  ├─ Admin Portal    │    ├─ iOS         │    ├─ Booking.com  │    ├─ Locks  │
│  ├─ Guest Portal    │    ├─ Android     │    ├─ Airbnb       │    ├─ HVAC   │
│  └─ Owner Portal    │    └─ PWA         │    └─ Expedia      │    └─ Energy │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           API GATEWAY LAYER                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Kong/AWS  │  │   Rate      │  │   WAF/DDoS  │  │   SSL/TLS           │ │
│  │   API GW    │  │   Limiting  │  │   Protection│  │   Termination       │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                         APPLICATION LAYER                                    │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      API Services (NestJS)                               ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  ││
│  │  │  Auth    │ │ Property │ │ Booking  │ │  Guest   │ │  Financial   │  ││
│  │  │  Service │ │  Service │ │  Service │ │  Service │ │   Service    │  ││
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────────┘  ││
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐  ││
│  │  │  Ops     │ │ Reporting│ │ Channel  │ │ Notification│ │  Search   │  ││
│  │  │  Service │ │  Service │ │  Manager │ │   Service   │ │  Service  │  ││
│  │  └──────────┘ └──────────┘ └──────────┘ └─────────────┘ └───────────┘  ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                    GraphQL Federation Gateway                            ││
│  │         (Unified schema across all microservices)                        ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                    Background Workers (BullMQ)                          ││
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌───────────────────┐ ││
│  │  │   Email     │ │   Invoice   │ │   Report    │ │  Channel Sync     │ ││
│  │  │   Worker    │ │   Worker    │ │   Worker    │ │  Worker           │ ││
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └───────────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
                                       ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            DATA LAYER                                        │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │  PostgreSQL │  │    Redis    │  │Elasticsearch│  │   ClickHouse        │ │
│  │  (Primary)  │  │   (Cache)   │  │   (Search)  │  │   (Analytics)       │ │
│  │  ├─ Tenant 1│  │  ├─ Session │  │  ├─ Guests  │  │  ├─ Events          │ │
│  │  ├─ Tenant 2│  │  ├─ Cache   │  │  ├─ Bookings│  │  ├─ Metrics         │ │
│  │  └─ Tenant N│  │  └─ Queue   │  │  └─ Units   │  │  └─ Aggregations    │ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────────┘ │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                          │
│  │    S3/MinIO │  │   Kafka/    │  │   InfluxDB  │                          │
│  │   (Files)   │  │   RabbitMQ  │  │   (Metrics) │                          │
│  │  ├─ Docs    │  │  (Events)   │  │             │                          │
│  │  ├─ Images  │  │             │  │             │                          │
│  │  └─ Backups │  │             │  │             │                          │
│  └─────────────┘  └─────────────┘  └─────────────┘                          │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Physical Architecture (Kubernetes)

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         KUBERNETES CLUSTER                                   │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         INGRESS CONTROLLER                               ││
│  │                    (NGINX / Traefik / Ambassador)                        ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         SERVICE MESH (Istio)                            ││
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐           ││
│  │  │  Auth   │ │ Property│ │ Booking │ │  Guest  │ │ Financial           ││
│  │  │  Pod    │ │  Pod    │ │  Pod    │ │  Pod    │ │  Pod    │ (3+ replicas││
│  │  │x3      │ │  x3     │ │  x3     │ │  x3     │ │  x3     │  each)     ││
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘           ││
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐                       ││
│  │  │   Ops   │ │Reporting│ │ Channel │ │ Worker  │                       ││
│  │  │  Pod    │ │  Pod    │ │  Pod    │ │  Pods   │ (auto-scaled)         ││
│  │  │  x3     │ │  x3     │ │  x3     │ │  x5-20  │                       ││
│  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘                       ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      STATEFUL SERVICES                                   ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ ││
│  │  │PostgreSQL   │  │    Redis    │  │Elasticsearch│  │  ClickHouse     │ ││
│  │  │  Cluster    │  │   Cluster   │  │   Cluster   │  │   Cluster       │ ││
│  │  │ (Patroni)   │  │  (Sentinel) │  │             │  │                 │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Service Decomposition

### 3.1 Microservices Overview

| Service | Responsibility | Tech Stack | Scaling |
|---------|---------------|------------|---------|
| **Auth Service** | Authentication, SSO, MFA, RBAC | NestJS, Keycloak | 3-5 pods |
| **Property Service** | Properties, buildings, units, amenities | NestJS, PostgreSQL | 3-10 pods |
| **Booking Service** | Reservations, availability, rate plans | NestJS, PostgreSQL | 5-15 pods |
| **Guest Service** | Guest profiles, preferences, documents | NestJS, PostgreSQL | 3-10 pods |
| **Financial Service** | Invoicing, payments, taxes, reports | NestJS, PostgreSQL | 3-10 pods |
| **Operations Service** | Housekeeping, maintenance, tasks | NestJS, PostgreSQL | 3-10 pods |
| **Reporting Service** | Dashboards, exports, analytics | NestJS, ClickHouse | 2-5 pods |
| **Channel Manager** | OTA integrations, sync | NestJS, BullMQ | 3-5 pods |
| **Notification Service** | Email, SMS, push notifications | NestJS, BullMQ | 3-5 pods |
| **Search Service** | Full-text search, filtering | NestJS, Elasticsearch | 2-3 pods |
| **File Service** | Document storage, images | NestJS, S3 | 2-3 pods |
| **Audit Service** | Immutable audit logs | NestJS, PostgreSQL | 2-3 pods |

### 3.2 Service Communication Patterns

```
┌─────────────────────────────────────────────────────────────────┐
│                    COMMUNICATION PATTERNS                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Synchronous (REST/gRPC) - For immediate responses              │
│  ═══════════════════════════════════════════════════════        │
│  Client → API Gateway → Service → Response                      │
│                                                                  │
│  Asynchronous (Events) - For decoupled operations               │
│  ═══════════════════════════════════════════════════════        │
│  Service → Event Bus → Consumers → Process                      │
│                                                                  │
│  Saga Pattern - For distributed transactions                    │
│  ═══════════════════════════════════════════════════════        │
│  Booking → Reserve → Payment → Confirm → Notify                 │
│      ↓        ↓         ↓         ↓       ↓                     │
│   Compensate if any step fails                                  │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. Multi-Tenancy Architecture

### 4.1 Tenant Isolation Strategy

**Primary Approach: Row-Level Security (RLS) with Schema Separation Option**

```sql
-- Row-Level Security Implementation
CREATE TABLE tenants (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    schema_name VARCHAR(63) UNIQUE, -- NULL for shared schema
    plan VARCHAR(50) DEFAULT 'standard',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW()
);

-- All tenant-scoped tables include tenant_id
CREATE TABLE properties (
    id UUID PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id),
    name VARCHAR(255) NOT NULL,
    -- ...
);

-- Enable RLS
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their tenant's data
CREATE POLICY tenant_isolation ON properties
    USING (tenant_id = current_setting('app.current_tenant')::UUID);
```

### 4.2 Tenant Provisioning Flow

```
New Tenant Signup
       │
       ▼
┌─────────────┐
│  Create     │
│  Tenant     │
│  Record     │
└──────┬──────┘
       │
       ▼
┌─────────────┐     ┌─────────────┐
│  Enterprise?│────►│ Create      │
│             │ No  │ Dedicated   │
│             │     │ Schema      │
└──────┬──────┘     └─────────────┘
       │ Yes
       ▼
┌─────────────┐
│  Use Shared │
│  Schema +   │
│  RLS        │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Provision  │
│  Default    │
│  Data       │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Create     │
│  Admin User │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Send       │
│  Welcome    │
│  Email      │
└─────────────┘
```

---

## 5. Event-Driven Architecture

### 5.1 Domain Events

| Event | Publisher | Consumers | Purpose |
|-------|-----------|-----------|---------|
| `BookingCreated` | Booking Service | Notification, Financial, Channel | Trigger workflows |
| `BookingConfirmed` | Booking Service | All services | Update availability |
| `PaymentReceived` | Financial Service | Booking, Notification | Confirm booking |
| `UnitStatusChanged` | Property Service | Booking, Operations | Sync availability |
| `GuestCheckedIn` | Booking Service | Operations, Financial | Start services |
| `MaintenanceRequested` | Operations Service | Notification, Financial | Create ticket |
| `InvoiceGenerated` | Financial Service | Notification, Audit | Send invoice |

### 5.2 Event Schema (CloudEvents)

```json
{
  "specversion": "1.0",
  "type": "com.pms.booking.created",
  "source": "booking-service",
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "time": "2024-01-15T10:30:00Z",
  "tenant": "tenant-123",
  "datacontenttype": "application/json",
  "data": {
    "bookingId": "booking-456",
    "propertyId": "prop-789",
    "guestId": "guest-012",
    "checkIn": "2024-02-01",
    "checkOut": "2024-02-05",
    "totalAmount": 850.00
  }
}
```

---

## 6. Integration Architecture

### 6.1 External Integrations

```
┌─────────────────────────────────────────────────────────────────┐
│                     INTEGRATION LAYER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  OTAs (Online Travel Agencies)                                  │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
│  │Booking. │  │ Airbnb  │  │ Expedia │  │  Others │            │
│  │  com    │  │         │  │         │  │         │            │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘            │
│       └─────────────┴─────────────┴─────────────┘               │
│                     │                                           │
│                     ▼                                           │
│              ┌─────────────┐                                    │
│              │   Channel   │                                    │
│              │   Manager   │                                    │
│              │   Service   │                                    │
│              └─────────────┘                                    │
│                                                                  │
│  Payment Providers                                              │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐            │
│  │ Stripe  │  │ Adyen   │  │ PayPal  │  │  Others │            │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘            │
│       └─────────────┴─────────────┴─────────────┘               │
│                     │                                           │
│                     ▼                                           │
│              ┌─────────────┐                                    │
│              │   Payment   │                                    │
│              │   Gateway   │                                    │
│              │   Adapter   │                                    │
│              └─────────────┘                                    │
│                                                                  │
│  Identity Providers                                             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐                         │
│  │  Okta   │  │ Azure   │  │ Google  │                         │
│  │         │  │   AD    │  │         │                         │
│  └────┬────┘  └────┬────┘  └────┬────┘                         │
│       └─────────────┴─────────────┘                             │
│                     │                                           │
│                     ▼                                           │
│              ┌─────────────┐                                    │
│              │    SSO      │                                    │
│              │   Gateway   │                                    │
│              └─────────────┘                                    │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 Integration Patterns

| Integration | Pattern | Protocol | Auth |
|-------------|---------|----------|------|
| Booking.com | Pull + Webhook | REST API | OAuth 2.0 |
| Airbnb | Push + Webhook | GraphQL | API Key |
| Stripe | Webhook | REST API | Webhook Signature |
| Adyen | Webhook | REST API | API Key |
| Okta | SSO | SAML 2.0 | SAML Assertion |
| Azure AD | SSO | OIDC | JWT |

---

## 7. Data Architecture

### 7.1 Data Classification

| Category | Data Types | Storage | Retention |
|----------|-----------|---------|-----------|
| **Transactional** | Bookings, payments, guests | PostgreSQL | 7 years |
| **Analytical** | Aggregates, metrics | ClickHouse | 3 years |
| **Search** | Guest names, property names | Elasticsearch | Synced |
| **Cache** | Sessions, hot data | Redis | TTL-based |
| **Files** | Documents, images | S3 | 7 years |
| **Logs** | Audit, application | S3 + Elasticsearch | 1 year |

### 7.2 Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        DATA FLOW                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Write Path                                                     │
│  ══════════                                                     │
│  Client → API → PostgreSQL → CDC → Kafka → Consumers            │
│                               │                                 │
│                               ├──► Elasticsearch (Search Index) │
│                               ├──► ClickHouse (Analytics)       │
│                               └──► Redis (Cache Invalidation)   │
│                                                                  │
│  Read Path                                                      │
│  ══════════                                                     │
│  Client → API → Cache? → Database                               │
│              │         │                                        │
│              Yes       No                                       │
│              │         │                                        │
│              ▼         ▼                                        │
│            Redis   PostgreSQL                                   │
│                                                                  │
│  Search Path                                                    │
│  ═════════════                                                  │
│  Client → Search API → Elasticsearch → Results                  │
│                                                                  │
│  Analytics Path                                                 │
│  ════════════════                                               │
│  Client → Reporting API → ClickHouse → Aggregations             │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. Caching Strategy

### 8.1 Cache Layers

| Layer | Technology | Use Case | TTL |
|-------|-----------|----------|-----|
| CDN | CloudFront/Cloudflare | Static assets, images | 1 day |
| Application | Redis | Sessions, user data | 1 hour |
| Query | Redis | Database query results | 5 minutes |
| Full-page | Redis | Public pages | 1 minute |

### 8.2 Cache Invalidation

```
┌─────────────────────────────────────────────────────────────────┐
│                  CACHE INVALIDATION STRATEGY                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Pattern: Cache-Aside with Event-Driven Invalidation            │
│                                                                  │
│  1. Read: Check cache → Miss → Query DB → Populate cache        │
│  2. Write: Update DB → Publish event → Invalidate cache         │
│                                                                  │
│  Event-Driven Invalidation:                                     │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐      │
│  │   DB    │───►│  CDC    │───►│  Kafka  │───►│  Cache  │      │
│  │  Write  │    │ Capture │    │  Topic  │    │  Purge  │      │
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘      │
│                                                                  │
│  Cache Keys:                                                    │
│  - tenant:{id}:config                                           │
│  - tenant:{id}:property:{id}                                    │
│  - tenant:{id}:availability:{date}:{unit_id}                    │
│  - tenant:{id}:guest:{id}                                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 9. Security Architecture

### 9.1 Defense in Depth

```
┌─────────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Layer 1: Perimeter                                             │
│  ├─ DDoS Protection (Cloudflare/AWS Shield)                     │
│  ├─ WAF (OWASP rules, custom rules)                             │
│  ├─ Rate Limiting (per IP, per user, per tenant)                │
│  └─ Geo-blocking (optional)                                     │
│                                                                  │
│  Layer 2: Network                                               │
│  ├─ VPC Isolation                                               │
│  ├─ Private subnets for databases                               │
│  ├─ Security groups (least privilege)                           │
│  └─ Network ACLs                                                │
│                                                                  │
│  Layer 3: Application                                           │
│  ├─ Authentication (OAuth 2.0, OIDC, SAML)                      │
│  ├─ Authorization (RBAC, ABAC)                                  │
│  ├─ Input validation                                            │
│  ├─ Output encoding                                             │
│  └─ CSRF protection                                             │
│                                                                  │
│  Layer 4: Data                                                  │
│  ├─ Encryption at rest (AES-256)                                │
│  ├─ Encryption in transit (TLS 1.3)                             │
│  ├─ Field-level encryption (PII)                                │
│  ├─ Tokenization (credit cards)                                 │
│  └─ Database encryption (TDE)                                   │
│                                                                  │
│  Layer 5: Audit                                                 │
│  ├─ Immutable audit logs                                        │
│  ├─ Access logging                                              │
│  ├─ SIEM integration                                            │
│  └─ Anomaly detection                                           │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 9.2 Authentication Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                  AUTHENTICATION FLOW                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Standard Login (Username/Password)                             │
│  ═══════════════════════════════════                            │
│  ┌──────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐      │
│  │Client│────►│ API GW  │────►│  Auth   │────►│   DB    │      │
│  └──────┘     └─────────┘     └─────────┘     └─────────┘      │
│     │                              │                 │          │
│     │                              │◄────────────────┘          │
│     │                              │ Verify credentials          │
│     │◄─────────────────────────────┘                            │
│     │    JWT Tokens (Access + Refresh)                          │
│     │                                                           │
│  ┌──────┐     ┌─────────┐     ┌─────────┐                      │
│  │Client│────►│ API GW  │────►│ Services│ (with JWT)            │
│  └──────┘     └─────────┘     └─────────┘                      │
│                                                                  │
│  SSO Login (SAML/OIDC)                                          │
│  ══════════════════════                                         │
│  ┌──────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐      │
│  │Client│────►│   IDP   │────►│  Auth   │────►│   DB    │      │
│  │      │◄────│ (Okta)  │◄────│ Service │     │         │      │
│  └──────┘     └─────────┘     └─────────┘     └─────────┘      │
│     │                              │                            │
│     │◄─────────────────────────────┘ JWT Tokens                 │
│                                                                  │
│  MFA Flow                                                       │
│  ════════                                                       │
│  1. Primary auth (password/SSO)                                 │
│  2. If MFA enabled → Challenge (TOTP/SMS/Biometric)             │
│  3. Verify MFA → Issue tokens                                   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 10. Observability Architecture

### 10.1 Observability Stack

```
┌─────────────────────────────────────────────────────────────────┐
│                    OBSERVABILITY STACK                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │Application  │  │  Metrics    │  │   Traces    │              │
│  │   Logs      │  │ (Prometheus)│  │   (Jaeger)  │              │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘              │
│         │                │                │                      │
│         └────────────────┼────────────────┘                      │
│                          │                                       │
│                          ▼                                       │
│                   ┌─────────────┐                                │
│                   │    Grafana  │                                │
│                   │  Dashboards │                                │
│                   └─────────────┘                                │
│                          │                                       │
│                          ▼                                       │
│                   ┌─────────────┐                                │
│                   │    PagerDuty│                                │
│                   │   Alerts    │                                │
│                   └─────────────┘                                │
│                                                                  │
│  Log Aggregation:                                                │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐       │
│  │  App    │───►│ Fluentd │───►│ Kafka   │───►│Elasticsearch│   │
│  │  Logs   │    │  Agent  │    │         │    │             │   │
│  └─────────┘    └─────────┘    └─────────┘    └─────────────┘   │
│                                                                  │
│  Metrics:                                                        │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐                      │
│  │  App    │───►│Prometheus│   │  Grafana │                      │
│  │Metrics  │    │  Server  │──►│          │                      │
│  └─────────┘    └─────────┘    └─────────┘                      │
│                                                                  │
│  Tracing:                                                        │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐                      │
│  │ OpenTelemetry ││  Jaeger  │   │  UI      │                      │
│  │   SDK   │───►│  Agent   │──►│          │                      │
│  └─────────┘    └─────────┘    └─────────┘                      │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 10.2 Key Metrics

| Category | Metric | Threshold | Alert |
|----------|--------|-----------|-------|
| **Availability** | Uptime | < 99.99% | P1 |
| **Latency** | p95 Response Time | > 500ms | P2 |
| **Error Rate** | 5xx Errors | > 0.1% | P1 |
| **Saturation** | CPU Usage | > 80% | P3 |
| **Saturation** | Memory Usage | > 85% | P3 |
| **Saturation** | DB Connections | > 80% | P2 |
| **Business** | Failed Bookings | > 1% | P1 |
| **Business** | Payment Failures | > 2% | P1 |

---

## 11. Deployment Architecture

### 11.1 CI/CD Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│                     CI/CD PIPELINE                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Developer pushes code                                          │
│         │                                                        │
│         ▼                                                        │
│  ┌─────────────┐                                                 │
│  │    GitHub   │                                                 │
│  │   (Source)  │                                                 │
│  └──────┬──────┘                                                 │
│         │                                                        │
│         ▼                                                        │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐        │
│  │    Build    │────►│    Test     │────►│   Security  │        │
│  │   (Jenkins) │     │   (Jest)    │     │   (Snyk)    │        │
│  │             │     │  Unit/Int   │     │  SAST/DAST  │        │
│  └──────┬──────┘     └─────────────┘     └─────────────┘        │
│         │                                                        │
│         ▼                                                        │
│  ┌─────────────┐                                                 │
│  │   Build     │                                                 │
│  │   Docker    │                                                 │
│  │   Images    │                                                 │
│  └──────┬──────┘                                                 │
│         │                                                        │
│         ▼                                                        │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐        │
│  │   Push to   │────►│   Deploy    │────►│   Smoke     │        │
│  │   ECR/ACR   │     │   to K8s    │     │   Tests     │        │
│  │             │     │  (Helm)     │     │             │        │
│  └─────────────┘     └─────────────┘     └─────────────┘        │
│                                                                  │
│  Environments:                                                   │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐       │
│  │   Dev   │───►│   QA    │───►│  Staging│───►│Production│       │
│  │         │    │         │    │         │    │ (Canary) │       │
│  └─────────┘    └─────────┘    └─────────┘    └─────────┘       │
│                                                                  │
│  Deployment Strategy: Blue/Green with Canary                    │
│  ┌─────────┐                                                     │
│  │  v1.0   │◄──── 100% traffic                                  │
│  │ (Blue)  │                                                     │
│  └─────────┘                                                     │
│       │                                                          │
│       ▼ Deploy v1.1                                              │
│  ┌─────────┐                                                     │
│  │  v1.1   │◄──── 5% traffic (Canary)                           │
│  │ (Green) │                                                     │
│  └─────────┘                                                     │
│       │                                                          │
│       ▼ Health checks pass                                       │
│  ┌─────────┐                                                     │
│  │  v1.1   │◄──── 100% traffic                                  │
│  │ (Green) │                                                     │
│  └─────────┘                                                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 11.2 Infrastructure as Code

| Component | Tool | Purpose |
|-----------|------|---------|
| Provisioning | Terraform | AWS/GCP/Azure resources |
| Configuration | Ansible | Server configuration |
| Orchestration | Kubernetes | Container orchestration |
| Packaging | Helm | K8s application packages |
| Secrets | Vault | Secret management |

---

## 12. Disaster Recovery

### 12.1 DR Strategy

| Component | RTO | RPO | Strategy |
|-----------|-----|-----|----------|
| PostgreSQL | 15 min | 5 min | Multi-region streaming replication |
| Redis | 5 min | 0 min | Redis Cluster with persistence |
| Elasticsearch | 30 min | 1 hour | Cross-cluster replication |
| Application | 10 min | N/A | Multi-region deployment |

### 12.2 Backup Strategy

```
┌─────────────────────────────────────────────────────────────────┐
│                     BACKUP STRATEGY                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  PostgreSQL:                                                    │
│  ├─ Continuous WAL archiving to S3                              │
│  ├─ Daily full backups (retained 30 days)                       │
│  ├─ Weekly backups (retained 12 weeks)                          │
│  └─ Monthly backups (retained 7 years)                          │
│                                                                  │
│  File Storage:                                                  │
│  ├─ Cross-region replication                                    │
│  ├─ Versioning enabled                                          │
│  └─ Lifecycle policies ( Glacier for old versions)              │
│                                                                  │
│  Configuration:                                                 │
│  ├─ Git-based version control                                   │
│  ├─ Automated backup of K8s manifests                           │
│  └─ Terraform state in S3 with versioning                       │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 13. Scalability Plan

### 13.1 Scaling Triggers

| Metric | Scale Up Trigger | Scale Down Trigger |
|--------|-----------------|-------------------|
| CPU | > 70% for 2 min | < 30% for 5 min |
| Memory | > 80% for 2 min | < 40% for 5 min |
| Requests/sec | > 1000/s per pod | < 200/s per pod |
| Queue depth | > 1000 messages | < 100 messages |
| DB Connections | > 80% pool | < 40% pool |

### 13.2 Scaling Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    SCALING ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  Horizontal Pod Autoscaler (HPA)                                │
│  ┌─────────┐    ┌─────────┐    ┌─────────┐                      │
│  │ Metrics │───►│   HPA   │───►│  Scale  │                      │
│  │ Server  │    │ Controller│   │  Pods   │                      │
│  └─────────┘    └─────────┘    └─────────┘                      │
│                                                                  │
│  Database Scaling:                                              │
│  ├─ Read replicas for read-heavy workloads                      │
│  ├─ Connection pooling (PgBouncer)                              │
│  ├─ Sharding by tenant for enterprise clients                   │
│  └─ Partitioning by date for time-series data                   │
│                                                                  │
│  Caching Scaling:                                               │
│  ├─ Redis Cluster for horizontal scaling                        │
│  ├─ Read-through caching for hot data                           │
│  └─ Cache warming for predictable loads                         │
│                                                                  │
│  Queue Scaling:                                                 │
│  ├─ BullMQ with Redis backend                                   │
│  ├─ Worker auto-scaling based on queue depth                    │
│  └─ Priority queues for critical operations                     │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 14. Technology Stack Summary

### 14.1 Approved Technologies

| Layer | Technology | Version | Justification |
|-------|-----------|---------|---------------|
| **Frontend** | React | 18.x | Component-based, large ecosystem |
| **Frontend** | Next.js | 14.x | SSR, SSG, API routes |
| **Frontend** | TypeScript | 5.x | Type safety, maintainability |
| **Frontend** | Tailwind CSS | 3.x | Utility-first, rapid development |
| **Frontend** | shadcn/ui | Latest | Accessible, customizable components |
| **Backend** | NestJS | 10.x | Enterprise-grade, modular |
| **Backend** | TypeScript | 5.x | Consistent with frontend |
| **Backend** | GraphQL | 16.x | Flexible queries, federation |
| **Database** | PostgreSQL | 16.x | ACID, RLS, JSON support |
| **Cache** | Redis | 7.x | Performance, pub/sub |
| **Search** | Elasticsearch | 8.x | Full-text, aggregations |
| **Analytics** | ClickHouse | Latest | Columnar, fast aggregations |
| **Queue** | BullMQ | Latest | Redis-based, reliable |
| **Message Bus** | Apache Kafka | 3.x | Event streaming, durability |
| **Auth** | Keycloak | 22.x | SSO, MFA, identity management |
| **Container** | Docker | 24.x | Consistent environments |
| **Orchestration** | Kubernetes | 1.28+ | Industry standard |
| **IaC** | Terraform | 1.6+ | Multi-cloud, state management |
| **CI/CD** | GitHub Actions | Latest | Integrated, scalable |
| **Monitoring** | Prometheus/Grafana | Latest | Industry standard |
| **Tracing** | Jaeger/OTel | Latest | Distributed tracing |

---

## 15. Decision Log

| Date | Decision | Alternatives | Rationale |
|------|----------|--------------|-----------|
| 2024-01 | Row-level multi-tenancy | Schema-per-tenant | Better resource utilization, easier maintenance |
| 2024-01 | NestJS for backend | Express, Fastify | Enterprise patterns, DI, testing |
| 2024-01 | PostgreSQL primary | MySQL, MongoDB | ACID compliance, RLS, JSON support |
| 2024-01 | GraphQL + REST | gRPC only | Flexibility, client needs, adoption |
| 2024-01 | Kubernetes | ECS, Cloud Run | Portability, ecosystem, control |
| 2024-01 | Kafka for events | RabbitMQ, SNS | Durability, replay, ecosystem |
| 2024-01 | ClickHouse analytics | BigQuery, Snowflake | Cost, control, performance |

---

## Appendix A: Glossary

| Term | Definition |
|------|------------|
| **PMS** | Property Management System |
| **OTA** | Online Travel Agency |
| **ADR** | Average Daily Rate |
| **RevPAR** | Revenue per Available Room |
| **RLS** | Row-Level Security |
| **SSO** | Single Sign-On |
| **MFA** | Multi-Factor Authentication |
| **CDC** | Change Data Capture |
| **RTO** | Recovery Time Objective |
| **RPO** | Recovery Point Objective |

---

## Appendix B: References

1. [OWASP Top 10](https://owasp.org/www-project-top-ten/)
2. [Cloud Native Computing Foundation](https://www.cncf.io/)
3. [Twelve-Factor App](https://12factor.net/)
4. [GDPR Guidelines](https://gdpr.eu/)
5. [SOC 2 Trust Services Criteria](https://www.aicpa.org/topic/audit-assurance/audit-and-assurance-greater-than-soc-2)

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: Architecture Team*
