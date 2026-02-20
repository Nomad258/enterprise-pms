# Property Management System - Scalability Plan

## Executive Summary

This document outlines the scalability strategy for the Property Management System, ensuring the platform can handle growth from hundreds to millions of units and users.

---

## 1. Scalability Requirements

### 1.1 Growth Projections

| Metric | Year 1 | Year 3 | Year 5 |
|--------|--------|--------|--------|
| Properties | 500 | 5,000 | 25,000 |
| Units | 50,000 | 500,000 | 2,500,000 |
| Users | 5,000 | 50,000 | 250,000 |
| Daily Bookings | 10,000 | 100,000 | 500,000 |
| API Requests/Day | 10M | 100M | 500M |
| Peak RPS | 1,000 | 10,000 | 50,000 |

### 1.2 Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| API Response Time (p95) | < 200ms | Under normal load |
| API Response Time (p99) | < 500ms | Under peak load |
| Page Load Time | < 2s | First contentful paint |
| Database Query Time (p95) | < 50ms | Cached queries |
| Availability | 99.99% | Annual uptime |
| Error Rate | < 0.1% | 5xx errors |

---

## 2. Scalability Architecture

### 2.1 Horizontal Scaling Strategy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    HORIZONTAL SCALING ARCHITECTURE                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         LOAD BALANCER LAYER                              ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                      ││
│  │  │   AWS ALB   │  │  CloudFlare │  │   AWS WAF   │                      ││
│  │  │  (Active)   │  │    CDN      │  │             │                      ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘                      ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                     │                                        │
│                                     ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      APPLICATION LAYER (Auto-scaled)                     ││
│  │                                                                          ││
│  │  ┌─────────────────────────────────────────────────────────────────┐    ││
│  │  │                    KUBERNETES HPA (3-50 pods)                    │    ││
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐  │    ││
│  │  │  │ API Pod │ │ API Pod │ │ API Pod │ │ API Pod │ │ API Pod │  │    ││
│  │  │  │  #1     │ │  #2     │ │  #3     │ │  #4     │ │  #N     │  │    ││
│  │  │  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘  │    ││
│  │  │                                                               │    ││
│  │  │  Scale Trigger: CPU > 70% OR Memory > 80% OR RPS > 1000/pod  │    ││
│  │  │  Scale Cooldown: 5 minutes (up), 10 minutes (down)            │    ││
│  │  └─────────────────────────────────────────────────────────────────┘    ││
│  │                                                                          ││
│  │  ┌─────────────────────────────────────────────────────────────────┐    ││
│  │  │              WORKER POOL (BullMQ - 5-100 workers)                │    ││
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐                            │    ││
│  │  │  │ Worker  │ │ Worker  │ │ Worker  │  (Auto-scaled by queue     │    ││
│  │  │  │  #1     │ │  #2     │ │  #N     │   depth)                   │    ││
│  │  │  └─────────┘ └─────────┘ └─────────┘                            │    ││
│  │  └─────────────────────────────────────────────────────────────────┘    ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                     │                                        │
│                                     ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         DATA LAYER (Scaled)                              ││
│  │                                                                          ││
│  │  ┌─────────────────────────────────────────────────────────────────┐    ││
│  │  │              POSTGRESQL (Primary + 5 Read Replicas)              │    ││
│  │  │  ┌─────────┐     ┌─────────┐ ┌─────────┐ ┌─────────┐           │    ││
│  │  │  │ Primary │────►│ Replica │ │ Replica │ │ Replica │           │    ││
│  │  │  │ (Write) │     │ (Read)  │ │ (Read)  │ │ (Read)  │           │    ││
│  │  │  └─────────┘     └─────────┘ └─────────┘ └─────────┘           │    ││
│  │  │                                                               │    ││
│  │  │  Connection Pool: PgBouncer (1000 connections)                │    ││
│  │  │  Read/Write Split: Automatic via ORM                          │    ││
│  │  └─────────────────────────────────────────────────────────────────┘    ││
│  │                                                                          ││
│  │  ┌─────────────────────────────────────────────────────────────────┐    ││
│  │  │              REDIS CLUSTER (6 nodes, 3 masters)                  │    ││
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐                           │    ││
│  │  │  │ Master  │ │ Master  │ │ Master  │                           │    ││
│  │  │  │ +Slave  │ │ +Slave  │ │ +Slave  │                           │    ││
│  │  │  └─────────┘ └─────────┘ └─────────┘                           │    ││
│  │  └─────────────────────────────────────────────────────────────────┘    ││
│  │                                                                          ││
│  │  ┌─────────────────────────────────────────────────────────────────┐    ││
│  │  │              ELASTICSEARCH (3-node cluster)                      │    ││
│  │  │  ┌─────────┐ ┌─────────┐ ┌─────────┐                           │    ││
│  │  │  │  Node   │ │  Node   │ │  Node   │                           │    ││
│  │  │  │  #1     │ │  #2     │ │  #3     │                           │    ││
│  │  │  └─────────┘ └─────────┘ └─────────┘                           │    ││
│  │  └─────────────────────────────────────────────────────────────────┘    ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Scaling Triggers

| Component | Scale Up Trigger | Scale Down Trigger | Max Scale |
|-----------|-----------------|-------------------|-----------|
| API Pods | CPU > 70% or RPS > 1000/pod | CPU < 30% for 10min | 50 pods |
| Workers | Queue depth > 1000 | Queue depth < 100 for 5min | 100 workers |
| DB Connections | Pool > 80% | Pool < 40% for 10min | 1000 conn |
| Read Replicas | Read latency > 50ms | Read latency < 20ms | 10 replicas |

---

## 3. Database Scaling Strategy

### 3.1 Read/Write Splitting

```typescript
// Database configuration with read replicas
const dbConfig = {
  datasources: {
    db: {
      url: process.env.DATABASE_URL, // Primary (write)
    },
  },
  // Read replica configuration
  readReplicas: [
    { url: process.env.DATABASE_REPLICA_1_URL },
    { url: process.env.DATABASE_REPLICA_2_URL },
    { url: process.env.DATABASE_REPLICA_3_URL },
  ],
};

// Prisma client with read replica support
const prisma = new PrismaClient(dbConfig)
  .$extends(readReplicas({
    replicas: dbConfig.readReplicas,
  }));

// Usage - automatic routing
await prisma.booking.create({ data: booking }); // → Primary
await prisma.booking.findMany({ where: filters }); // → Replica
```

### 3.2 Connection Pooling

```yaml
# PgBouncer configuration
databases:
  pms = host=postgres-primary port=5432 dbname=pms

pgbouncer:
  listen_port: 6432
  listen_addr: 0.0.0.0
  auth_type: md5
  auth_file: /etc/pgbouncer/userlist.txt
  
  # Pool settings
  pool_mode: transaction
  max_client_conn: 10000
  default_pool_size: 25
  min_pool_size: 10
  reserve_pool_size: 5
  reserve_pool_timeout: 3
  
  # Timeouts
  server_idle_timeout: 600
  server_lifetime: 3600
  server_connect_timeout: 15
  query_timeout: 0
  query_wait_timeout: 120
  client_idle_timeout: 0
  client_login_timeout: 60
```

### 3.3 Partitioning Strategy

```sql
-- Time-based partitioning for large tables
CREATE TABLE booking.reservations (
    id UUID NOT NULL,
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    -- ... other columns
    PRIMARY KEY (id, check_in)
) PARTITION BY RANGE (check_in);

-- Create monthly partitions
CREATE TABLE booking.reservations_2024_01 PARTITION OF booking.reservations
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
    
CREATE TABLE booking.reservations_2024_02 PARTITION OF booking.reservations
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');

-- Automated partition creation
CREATE OR REPLACE FUNCTION create_monthly_partition()
RETURNS void AS $$
DECLARE
    partition_date DATE;
    partition_name TEXT;
    start_date DATE;
    end_date DATE;
BEGIN
    partition_date := DATE_TRUNC('month', NOW() + INTERVAL '1 month');
    partition_name := 'reservations_' || TO_CHAR(partition_date, 'YYYY_MM');
    start_date := partition_date;
    end_date := partition_date + INTERVAL '1 month';
    
    EXECUTE format(
        'CREATE TABLE IF NOT EXISTS booking.%I PARTITION OF booking.reservations
         FOR VALUES FROM (%L) TO (%L)',
        partition_name, start_date, end_date
    );
END;
$$ LANGUAGE plpgsql;
```

### 3.4 Sharding Strategy (Future)

```typescript
// Tenant-based sharding for enterprise customers
interface ShardConfig {
  shardKey: 'tenant_id';
  strategy: 'hash' | 'range';
  shards: Shard[];
}

const shardConfig: ShardConfig = {
  shardKey: 'tenant_id',
  strategy: 'hash',
  shards: [
    { id: 'shard-1', hosts: ['db-shard-1'], tenants: ['tenant-a', 'tenant-b'] },
    { id: 'shard-2', hosts: ['db-shard-2'], tenants: ['tenant-c', 'tenant-d'] },
    { id: 'shard-3', hosts: ['db-shard-3'], tenants: ['tenant-e', 'tenant-f'] },
  ],
};

// Shard router
class ShardRouter {
  getShardForTenant(tenantId: string): Shard {
    const hash = crypto.createHash('md5').update(tenantId).digest('hex');
    const shardIndex = parseInt(hash, 16) % shardConfig.shards.length;
    return shardConfig.shards[shardIndex];
  }
}
```

---

## 4. Caching Strategy

### 4.1 Multi-Layer Caching

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         CACHING LAYERS                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Layer 1: CDN (CloudFlare/CloudFront)                                       │
│  ═══════════════════════════════════════                                    │
│  • Static assets (images, CSS, JS)                                          │
│  • TTL: 1 day                                                               │
│  • Cache key: URL + query params                                            │
│                                                                              │
│  Layer 2: Application Cache (Redis)                                         │
│  ═══════════════════════════════════                                        │
│  • Session data                                                             │
│  • User profiles                                                            │
│  • Configuration                                                            │
│  • TTL: 1 hour                                                              │
│                                                                              │
│  Layer 3: Query Cache (Redis)                                               │
│  ═══════════════════════════════                                            │
│  • Database query results                                                   │
│  • Availability data                                                        │
│  • TTL: 5 minutes                                                           │
│                                                                              │
│  Layer 4: Full-Page Cache (Redis)                                           │
│  ═════════════════════════════════                                          │
│  • Public pages                                                             │
│  • Dashboard data                                                           │
│  • TTL: 1 minute                                                            │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Cache Implementation

```typescript
// Redis cache service
@Injectable()
export class CacheService {
  constructor(@InjectRedis() private redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redis.get(key);
    return data ? JSON.parse(data) : null;
  }

  async set<T>(
    key: string,
    value: T,
    ttlSeconds: number
  ): Promise<void> {
    await this.redis.setex(key, ttlSeconds, JSON.stringify(value));
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async deletePattern(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}

// Cache-aside pattern with decorator
function Cacheable(options: {
  key: string;
  ttl: number;
  invalidateOn?: string[];
}) {
  return function (target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const cacheService = this.cacheService as CacheService;
      const cacheKey = `${options.key}:${JSON.stringify(args)}`;
      
      // Try cache first
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        return cached;
      }
      
      // Execute and cache
      const result = await originalMethod.apply(this, args);
      await cacheService.set(cacheKey, result, options.ttl);
      
      return result;
    };
    
    return descriptor;
  };
}

// Usage
@Injectable()
export class PropertyService {
  constructor(
    private prisma: PrismaService,
    private cacheService: CacheService
  ) {}

  @Cacheable({ key: 'property', ttl: 3600 })
  async findById(id: string): Promise<Property> {
    return this.prisma.property.findUnique({ where: { id } });
  }

  @Cacheable({ key: 'availability', ttl: 300 })
  async getAvailability(
    propertyId: string,
    from: Date,
    to: Date
  ): Promise<Availability[]> {
    return this.prisma.availability.findMany({
      where: { propertyId, date: { gte: from, lte: to } },
    });
  }
}

// Cache invalidation via events
@OnEvent('booking.created')
async handleBookingCreated(payload: BookingCreatedEvent) {
  // Invalidate availability cache
  await this.cacheService.deletePattern(
    `availability:${payload.propertyId}:*`
  );
  
  // Invalidate unit status cache
  await this.cacheService.deletePattern(
    `unit:${payload.unitId}:*`
  );
}
```

---

## 5. Message Queue Scaling

### 5.1 Queue Architecture

```typescript
// BullMQ configuration for scalable workers
const queueConfig = {
  connection: {
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT),
    password: process.env.REDIS_PASSWORD,
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000,
    },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
};

// Queue definitions
export const queues = {
  emails: new Queue('emails', queueConfig),
  invoices: new Queue('invoices', queueConfig),
  reports: new Queue('reports', queueConfig),
  channelSync: new Queue('channel-sync', queueConfig),
  webhooks: new Queue('webhooks', queueConfig),
};

// Worker configuration with auto-scaling
const workerConfig = {
  connection: queueConfig.connection,
  concurrency: 10,
  limiter: {
    max: 100,
    duration: 1000,
  },
};

// Email worker
const emailWorker = new Worker('emails', async (job) => {
  await sendEmail(job.data);
}, workerConfig);

// Auto-scaling based on queue depth
async function scaleWorkers(queueName: string) {
  const queue = queues[queueName];
  const jobCounts = await queue.getJobCounts('wait', 'active');
  const waitingJobs = jobCounts.wait;
  const activeJobs = jobCounts.active;
  
  // Scale up if queue depth > threshold
  if (waitingJobs > 1000 && activeJobs < 100) {
    await kubernetes.scaleDeployment(
      `${queueName}-worker`,
      Math.min(activeJobs + 5, 100)
    );
  }
  
  // Scale down if queue is empty
  if (waitingJobs === 0 && activeJobs > 5) {
    await kubernetes.scaleDeployment(
      `${queueName}-worker`,
      Math.max(activeJobs - 2, 5)
    );
  }
}
```

---

## 6. Performance Optimization

### 6.1 Query Optimization

```typescript
// N+1 problem prevention with Prisma
const bookings = await prisma.booking.findMany({
  where: { propertyId },
  include: {
    guest: true,        // Fetched in single query
    property: true,     // Fetched in single query
    units: {            // Fetched in single query
      include: {
        unitType: true, // Fetched in single query
      },
    },
  },
});

// Select only needed fields
const guests = await prisma.guest.findMany({
  select: {
    id: true,
    firstName: true,
    lastName: true,
    email: true,
    // Exclude: documentNumber, internalNotes, etc.
  },
  take: 20,
  skip: (page - 1) * 20,
});

// Use database indexes
// CREATE INDEX idx_bookings_property_dates ON bookings(property_id, check_in, check_out);

// Cursor-based pagination for large datasets
async function getBookingsCursor(cursor?: string) {
  return prisma.booking.findMany({
    take: 100,
    skip: cursor ? 1 : 0,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdAt: 'desc' },
  });
}
```

### 6.2 Frontend Optimization

```typescript
// Next.js configuration for performance
const nextConfig = {
  // Image optimization
  images: {
    domains: ['cdn.pms-platform.com'],
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200],
  },
  
  // Code splitting
  experimental: {
    optimizePackageImports: ['lodash', 'date-fns'],
  },
  
  // Compression
  compress: true,
  
  // Static optimization
  output: 'standalone',
};

// React Query optimization
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000,   // 10 minutes
      retry: 3,
      refetchOnWindowFocus: false,
    },
  },
});

// Virtual scrolling for large lists
import { useVirtualizer } from '@tanstack/react-virtual';

function VirtualizedList({ items }) {
  const parentRef = useRef<HTMLDivElement>(null);
  
  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50,
    overscan: 5,
  });
  
  return (
    <div ref={parentRef} style={{ height: '400px', overflow: 'auto' }}>
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: 'relative' }}>
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            {items[virtualItem.index]}
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 7. Load Testing

### 7.1 Test Scenarios

```typescript
// k6 load testing script
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 100 },   // Ramp up
    { duration: '5m', target: 100 },   // Steady state
    { duration: '2m', target: 200 },   // Ramp up
    { duration: '5m', target: 200 },   // Steady state
    { duration: '2m', target: 400 },   // Peak load
    { duration: '5m', target: 400 },   // Peak sustained
    { duration: '2m', target: 0 },     // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<200'],  // 95% under 200ms
    http_req_failed: ['rate<0.01'],    // Error rate < 1%
  },
};

export default function () {
  // Get availability
  const availabilityRes = http.get(
    `${__ENV.API_URL}/availability?propertyId=123&from=2024-02-01&to=2024-02-28`
  );
  check(availabilityRes, {
    'availability status is 200': (r) => r.status === 200,
    'availability response time < 200ms': (r) => r.timings.duration < 200,
  });
  
  sleep(1);
  
  // Create booking (10% of requests)
  if (Math.random() < 0.1) {
    const bookingRes = http.post(
      `${__ENV.API_URL}/bookings`,
      JSON.stringify({
        propertyId: '123',
        guestId: '456',
        checkIn: '2024-02-15',
        checkOut: '2024-02-18',
        unitTypeId: '789',
      }),
      { headers: { 'Content-Type': 'application/json' } }
    );
    check(bookingRes, {
      'booking status is 201': (r) => r.status === 201,
    });
  }
  
  sleep(1);
}
```

### 7.2 Performance Monitoring

```typescript
// Prometheus metrics
import { Counter, Histogram, register } from 'prom-client';

const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
});

const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code'],
});

const dbQueryDuration = new Histogram({
  name: 'db_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation', 'table'],
  buckets: [0.001, 0.005, 0.01, 0.05, 0.1, 0.5],
});

// Middleware to track metrics
app.use((req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.route?.path || req.path;
    
    httpRequestDuration.observe(
      { method: req.method, route, status_code: res.statusCode },
      duration
    );
    
    httpRequestsTotal.inc({
      method: req.method,
      route,
      status_code: res.statusCode,
    });
  });
  
  next();
});
```

---

## 8. Cost Optimization

### 8.1 Resource Right-Sizing

| Component | Initial | Optimized | Savings |
|-----------|---------|-----------|---------|
| API Pods | 10 x 2 CPU / 4GB | 5 x 1 CPU / 2GB | 50% |
| Database | db.r5.4xlarge | db.r5.2xlarge | 50% |
| Cache | cache.r6g.xlarge | cache.r6g.large | 50% |
| Storage | 1TB gp2 | 500GB gp3 | 60% |

### 8.2 Spot Instances

```yaml
# Spot instance node group for workers
apiVersion: karpenter.sh/v1alpha5
kind: Provisioner
metadata:
  name: spot-workers
spec:
  requirements:
    - key: karpenter.sh/capacity-type
      operator: In
      values: ["spot"]
    - key: node.kubernetes.io/instance-type
      operator: In
      values: ["m6i.large", "m6i.xlarge", "m5.large", "m5.xlarge"]
  limits:
    resources:
      cpu: 1000
      memory: 4000Gi
  ttlSecondsAfterEmpty: 30
```

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: Platform Engineering Team*
