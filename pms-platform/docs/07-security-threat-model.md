# Property Management System - Security Threat Model

## Executive Summary

This document presents a comprehensive threat model for the Property Management System, identifying potential security threats, attack vectors, and mitigation strategies.

---

## 1. Threat Modeling Approach

### 1.1 Methodology

We use the STRIDE framework combined with MITRE ATT&CK for comprehensive threat identification:

| Category | Description | Example |
|----------|-------------|---------|
| **S**poofing | Impersonating someone/something | Stolen credentials, session hijacking |
| **T**ampering | Modifying data/code | SQL injection, request tampering |
| **R**epudiation | Denying actions | Missing audit logs |
| **I**nformation Disclosure | Exposing information | Data breaches, verbose errors |
| **D**enial of Service | Disrupting service | DDoS, resource exhaustion |
| **E**levation of Privilege | Gaining unauthorized access | Privilege escalation, IDOR |

### 1.2 Threat Model Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         THREAT MODEL OVERVIEW                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  External Threats                                                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐ │
│  │   Malicious │  │   Automated │  │  Competitor │  │  Nation State       │ │
│  │    Users    │  │    Bots     │  │  Espionage  │  │  Actors             │ │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  └──────────┬──────────┘ │
│         │                │                │                    │            │
│         └────────────────┴────────────────┴────────────────────┘            │
│                                    │                                         │
│                                    ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         ATTACK VECTORS                                   ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ ││
│  │  │   Web App   │  │    API      │  │   Mobile    │  │   Third-Party   │ ││
│  │  │   (XSS,     │  │  (Injection,│  │   (Reverse  │  │   Integrations  │ ││
│  │  │   CSRF)     │  │   Broken    │  │   Engineer) │  │                 │ ││
│  │  │             │  │   Auth)     │  │             │  │                 │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                    │                                         │
│                                    ▼                                         │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      SYSTEM COMPONENTS                                   ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐ ││
│  │  │   Client    │  │    API      │  │  Database   │  │   Infrastructure│ ││
│  │  │   Layer     │  │   Layer     │  │    Layer    │  │      Layer      │ ││
│  │  │             │  │             │  │             │  │                 │ ││
│  │  │ • Browser   │  │ • REST API  │  │ • PostgreSQL│  │ • Kubernetes    │ ││
│  │  │ • Mobile    │  │ • GraphQL   │  │ • Redis     │  │ • Network       │ ││
│  │  │ • Partner   │  │ • WebSocket │  │ • Search    │  │ • Storage       │ ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────────┘ ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Asset Inventory

### 2.1 Critical Assets

| Asset | Classification | Owner | Location |
|-------|---------------|-------|----------|
| Guest PII | Highly Sensitive | Data Protection Officer | PostgreSQL (encrypted) |
| Payment Data | PCI-DSS | Finance | Tokenized (Stripe/Adyen) |
| Financial Records | Confidential | CFO | PostgreSQL + S3 |
| Authentication Credentials | Highly Sensitive | Security Team | HashiCorp Vault |
| API Keys | Sensitive | Platform Team | Kubernetes Secrets |
| Source Code | Confidential | Engineering | GitHub (private) |
| Audit Logs | Critical | Compliance | PostgreSQL + S3 |
| System Configurations | Sensitive | DevOps | Git (encrypted) |

### 2.2 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                          DATA FLOW ANALYSIS                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Guest Data Flow                                                             │
│  ════════════════                                                            │
│  ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  Guest  │────►│   Web App   │────►│   API GW    │────►│   Booking   │   │
│  │         │     │             │     │  (WAF)      │     │   Service   │   │
│  └─────────┘     └─────────────┘     └─────────────┘     └──────┬──────┘   │
│                                                                  │          │
│                                                                  ▼          │
│                                                           ┌─────────────┐   │
│                                                           │  PostgreSQL │   │
│                                                           │  (Encrypted)│   │
│                                                           └─────────────┘   │
│                                                                              │
│  Payment Data Flow                                                           │
│  ══════════════════                                                          │
│  ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  Guest  │────►│   Web App   │────►│   Stripe    │────►│   Banking   │   │
│  │         │     │  (Token.js) │     │   (PCI)     │     │   Network   │   │
│  └─────────┘     └─────────────┘     └─────────────┘     └─────────────┘   │
│                                                                              │
│  Admin Data Flow                                                             │
│  ════════════════                                                            │
│  ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  Admin  │────►│   Web App   │────►│   API GW    │────►│   Internal  │   │
│  │         │     │  (MFA)      │     │  (RBAC)     │     │   Services  │   │
│  └─────────┘     └─────────────┘     └─────────────┘     └─────────────┘   │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Threat Analysis by Component

### 3.1 Authentication & Authorization Threats

| Threat ID | Threat | STRIDE | Severity | Likelihood | Risk |
|-----------|--------|--------|----------|------------|------|
| AUTH-001 | Credential stuffing attacks | S | High | High | Critical |
| AUTH-002 | Brute force password attacks | S | High | Medium | High |
| AUTH-003 | Session hijacking | S | High | Medium | High |
| AUTH-004 | JWT token theft/replay | S | High | Medium | High |
| AUTH-005 | Privilege escalation | E | Critical | Low | High |
| AUTH-006 | OAuth flow manipulation | S/T | High | Low | Medium |
| AUTH-007 | MFA bypass | S | Critical | Low | High |

#### Mitigation Strategies

```typescript
// Rate limiting for authentication
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true,
  handler: (req, res) => {
    res.status(429).json({
      error: 'Too many login attempts. Please try again later.'
    });
  },
  keyGenerator: (req) => req.ip + ':' + req.body.email,
});

// Password policy enforcement
const passwordPolicy = {
  minLength: 12,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  checkCommonPasswords: true,
  checkLeakedPasswords: true, // Have I Been Pwned API
  maxAge: 90, // days
  historyCount: 12,
};

// Session security
const sessionConfig = {
  httpOnly: true,
  secure: true,
  sameSite: 'strict',
  maxAge: 8 * 60 * 60 * 1000, // 8 hours
  rolling: true,
};

// JWT security
const jwtConfig = {
  algorithm: 'RS256', // Asymmetric signing
  expiresIn: '15m',
  issuer: 'pms-auth',
  audience: 'pms-api',
};
```

### 3.2 API Security Threats

| Threat ID | Threat | STRIDE | Severity | Likelihood | Risk |
|-----------|--------|--------|----------|------------|------|
| API-001 | SQL Injection | T | Critical | Low | High |
| API-002 | NoSQL Injection | T | Critical | Low | High |
| API-003 | Mass assignment | T | High | Medium | High |
| API-004 | IDOR (Insecure Direct Object Reference) | I/E | Critical | Medium | Critical |
| API-005 | API key leakage | I | High | Medium | High |
| API-006 | Request/response tampering | T | High | Low | Medium |
| API-007 | GraphQL query depth attacks | D | Medium | Low | Low |

#### Mitigation Strategies

```typescript
// Input validation with Zod
const bookingSchema = z.object({
  propertyId: z.string().uuid(),
  guestId: z.string().uuid(),
  checkIn: z.date().min(new Date()),
  checkOut: z.date(),
  unitTypeId: z.string().uuid(),
}).refine(data => data.checkOut > data.checkIn, {
  message: "Check-out must be after check-in"
});

// Parameterized queries (Prisma)
const booking = await prisma.booking.findUnique({
  where: { id: bookingId }, // Automatically parameterized
  include: {
    guest: true,
    property: true,
  },
});

// IDOR prevention - verify ownership
async function getBooking(req: Request, res: Response) {
  const { id } = req.params;
  const user = req.user;
  
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { property: true },
  });
  
  // Verify user has access to this booking's property
  if (!booking || !user.propertyAccess.includes(booking.propertyId)) {
    return res.status(404).json({ error: 'Booking not found' });
  }
  
  return res.json(booking);
}

// Rate limiting per API key
const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: (req) => req.user?.tier === 'enterprise' ? 10000 : 1000,
  keyGenerator: (req) => req.headers['x-api-key'] || req.ip,
});

// GraphQL depth limiting
const graphqlConfig = {
  validationRules: [
    depthLimit(10),
    complexityLimit(1000),
  ],
};
```

### 3.3 Data Security Threats

| Threat ID | Threat | STRIDE | Severity | Likelihood | Risk |
|-----------|--------|--------|----------|------------|------|
| DATA-001 | Data breach (unauthorized access) | I | Critical | Low | High |
| DATA-002 | Data exfiltration | I | Critical | Medium | Critical |
| DATA-003 | Insecure data storage | I | High | Low | Medium |
| DATA-004 | Data tampering | T | High | Low | Medium |
| DATA-005 | Backup exposure | I | High | Low | Medium |
| DATA-006 | GDPR/privacy violations | I/R | High | Medium | High |

#### Mitigation Strategies

```typescript
// Encryption at rest
const encryptionConfig = {
  algorithm: 'aes-256-gcm',
  keyManagement: 'AWS KMS / HashiCorp Vault',
  fieldEncryption: ['ssn', 'passport_number', 'credit_card_token'],
};

// Database encryption (PostgreSQL TDE)
// Enabled at the database level

// Field-level encryption for sensitive data
import { encrypt, decrypt } from './encryption';

class GuestService {
  async createGuest(data: CreateGuestDto) {
    // Encrypt sensitive fields before storage
    const encryptedData = {
      ...data,
      documentNumber: data.documentNumber 
        ? await encrypt(data.documentNumber)
        : undefined,
    };
    
    return prisma.guest.create({ data: encryptedData });
  }
  
  async getGuest(id: string) {
    const guest = await prisma.guest.findUnique({ where: { id } });
    
    // Decrypt sensitive fields
    if (guest?.documentNumber) {
      guest.documentNumber = await decrypt(guest.documentNumber);
    }
    
    return guest;
  }
}

// Data masking for logs
const sensitiveFields = ['password', 'ssn', 'creditCard', 'documentNumber'];

function maskSensitiveData(data: any): any {
  const masked = { ...data };
  for (const field of sensitiveFields) {
    if (masked[field]) {
      masked[field] = '***REDACTED***';
    }
  }
  return masked;
}

// Audit logging
async function auditLog(event: AuditEvent) {
  await prisma.auditLog.create({
    data: {
      ...event,
      timestamp: new Date(),
      hash: calculateHash(event), // For integrity
    },
  });
}
```

### 3.4 Infrastructure Threats

| Threat ID | Threat | STRIDE | Severity | Likelihood | Risk |
|-----------|--------|--------|----------|------------|------|
| INF-001 | DDoS attacks | D | High | Medium | High |
| INF-002 | Container escape | E | Critical | Low | High |
| INF-003 | Kubernetes RBAC abuse | E | Critical | Low | High |
| INF-004 | Supply chain attacks | T | Critical | Low | High |
| INF-005 | Secrets leakage | I | Critical | Medium | Critical |
| INF-006 | Network segmentation bypass | I/E | High | Low | Medium |

#### Mitigation Strategies

```yaml
# Kubernetes security context
apiVersion: apps/v1
kind: Deployment
spec:
  template:
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1000
        fsGroup: 1000
        seccompProfile:
          type: RuntimeDefault
      containers:
        - name: app
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop:
                - ALL
          resources:
            limits:
              cpu: "1"
              memory: "1Gi"
            requests:
              cpu: "100m"
              memory: "256Mi"

# Network policies
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-network-policy
spec:
  podSelector:
    matchLabels:
      app: pms-api
  policyTypes:
    - Ingress
    - Egress
  ingress:
    - from:
        - podSelector:
            matchLabels:
              app: nginx-ingress
      ports:
        - protocol: TCP
          port: 3000
  egress:
    - to:
        - podSelector:
            matchLabels:
              app: postgres
      ports:
        - protocol: TCP
          port: 5432
    - to:
        - podSelector:
            matchLabels:
              app: redis
      ports:
        - protocol: TCP
          port: 6379
```

---

## 4. Attack Scenarios

### 4.1 Scenario 1: Account Takeover

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    ACCOUNT TAKEOVER ATTACK SCENARIO                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Attack Chain:                                                               │
│  ═════════════                                                               │
│                                                                              │
│  1. RECONNAISSANCE                                                          │
│     • Attacker harvests credentials from previous data breach               │
│     • Identifies PMS platform users via LinkedIn                            │
│                                                                              │
│  2. CREDENTIAL STUFFING                                                     │
│     • Automated login attempts with stolen credentials                      │
│     ┌─────────┐    ┌─────────────┐    ┌─────────────┐                      │
│     │ Attacker│───►│   Botnet    │───►│  Login API  │                      │
│     │         │    │             │    │             │                      │
│     └─────────┘    └─────────────┘    └──────┬──────┘                      │
│                                               │                              │
│  3. DETECTION & MITIGATION                                                   │
│     • Rate limiting triggers after 5 failed attempts                        │
│     • IP blocking after 10 attempts                                         │
│     • CAPTCHA challenge presented                                           │
│     • Security alert sent to SOC                                            │
│                                               ▼                              │
│                                        ┌─────────────┐                      │
│                                        │   BLOCKED   │                      │
│                                        └─────────────┘                      │
│                                                                              │
│  4. SUCCESSFUL LOGIN (if credentials valid)                                 │
│     • MFA challenge triggered (if enabled)                                  │
│     • New device notification sent to user                                  │
│     • Session created with short TTL                                        │
│                                                                              │
│  Mitigations:                                                               │
│  • Rate limiting per IP and user                                            │
│  • Credential breach detection (HIBP)                                       │
│  • MFA enforcement for privileged roles                                     │
│  • Anomaly detection for login patterns                                     │
│  • Device fingerprinting                                                    │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Scenario 2: Data Exfiltration

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      DATA EXFILTRATION SCENARIO                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Attack Chain:                                                               │
│  ═════════════                                                               │
│                                                                              │
│  1. INITIAL ACCESS                                                          │
│     • Compromised employee account via phishing                             │
│     • Attacker gains access to front desk role                              │
│                                                                              │
│  2. PRIVILEGE ESCALATION ATTEMPT                                            │
│     • Attempt to access admin functions                                     │
│     • RBAC prevents unauthorized access                                     │
│     ┌─────────┐    ┌─────────────┐    ┌─────────────┐                      │
│     │Attacker │───►│  Attempts   │───►│   RBAC      │                      │
│     │(Front   │    │  Admin API  │    │   DENIES    │                      │
│     │ Desk)   │    │             │    │             │                      │
│     └─────────┘    └─────────────┘    └─────────────┘                      │
│                                                                              │
│  3. DATA HARVESTING (within permissions)                                    │
│     • Attacker queries guest data via legitimate API                        │
│     • Attempts to export large datasets                                     │
│                                                                              │
│  4. DETECTION & MITIGATION                                                   │
│     • Unusual query volume detected                                         │
│     • Export size limit triggered                                           │
│     • Alert sent to security team                                           │
│     • Session terminated                                                    │
│                                                                              │
│  Mitigations:                                                               │
│  • Principle of least privilege                                             │
│  • Query rate limiting                                                      │
│  • Export size limits                                                       │
│  • Data loss prevention (DLP)                                               │
│  • User behavior analytics                                                  │
│  • Database activity monitoring                                             │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 5. Security Controls Matrix

### 5.1 Preventive Controls

| Control | Implementation | Coverage |
|---------|---------------|----------|
| Input Validation | Zod schemas, parameterized queries | All inputs |
| Authentication | JWT + MFA + SSO | All users |
| Authorization | RBAC with property scoping | All endpoints |
| Encryption at Rest | AES-256-GCM + KMS | All sensitive data |
| Encryption in Transit | TLS 1.3 | All connections |
| Secrets Management | HashiCorp Vault | All secrets |
| Container Security | Non-root, read-only FS | All containers |
| Network Segmentation | Kubernetes NetworkPolicy | All namespaces |

### 5.2 Detective Controls

| Control | Implementation | Coverage |
|---------|---------------|----------|
| Audit Logging | Immutable PostgreSQL logs | All actions |
| SIEM Integration | Splunk/Elastic | All logs |
| Anomaly Detection | ML-based UEBA | User behavior |
| Vulnerability Scanning | Trivy, Snyk | All images |
| Penetration Testing | Quarterly external tests | Full system |
| Code Review | Mandatory PR reviews | All code |
| Dependency Scanning | Snyk, Dependabot | All dependencies |

### 5.3 Responsive Controls

| Control | Implementation | Coverage |
|---------|---------------|----------|
| Incident Response | Runbooks + PagerDuty | All incidents |
| Automated Blocking | Fail2ban + WAF | Attacks |
| Session Revocation | Redis-based session store | All sessions |
| Secrets Rotation | Automated rotation | All secrets |
| Backup Recovery | Point-in-time recovery | All data |

---

## 6. Compliance Mapping

### 6.1 GDPR Compliance

| Requirement | Implementation |
|-------------|---------------|
| Lawful basis | Consent + Contractual necessity |
| Data minimization | Only collect required data |
| Right to access | Self-service export |
| Right to erasure | Automated deletion workflow |
| Data portability | JSON/CSV export |
| Breach notification | 72-hour internal process |
| DPO appointment | Designated DPO |
| Privacy by design | Security review gate |

### 6.2 PCI-DSS Compliance

| Requirement | Implementation |
|-------------|---------------|
| Cardholder data | Never stored - tokenized |
| Encryption | TLS 1.3 for transmission |
| Access control | RBAC + MFA |
| Network security | VPC + Network policies |
| Monitoring | Comprehensive logging |
| Vulnerability management | Monthly scans |

### 6.3 SOC 2 Type II

| Trust Service Criteria | Controls |
|------------------------|----------|
| Security | All security controls |
| Availability | 99.99% SLA + monitoring |
| Processing Integrity | Input validation + audit logs |
| Confidentiality | Encryption + access controls |
| Privacy | GDPR compliance |

---

## Appendix: Risk Register

| ID | Threat | Risk Score | Mitigation Status | Owner |
|----|--------|------------|-------------------|-------|
| R001 | Credential stuffing | Critical | Implemented | Security |
| R002 | SQL Injection | High | Implemented | Engineering |
| R003 | IDOR | Critical | Implemented | Engineering |
| R004 | Data breach | Critical | In Progress | Security |
| R005 | DDoS | High | Implemented | DevOps |
| R006 | Insider threat | High | Monitoring | Security |
| R007 | Supply chain | High | In Progress | DevOps |
| R008 | Secrets leakage | Critical | Implemented | DevOps |

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: Security Team*
