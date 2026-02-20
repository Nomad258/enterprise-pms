# Property Management System - Authentication & RBAC Model

## Executive Summary

This document defines the comprehensive authentication, authorization, and role-based access control (RBAC) system for the Property Management Platform. The design ensures enterprise-grade security, auditability, and granular permission management.

---

## 1. Authentication Architecture

### 1.1 Authentication Methods

| Method | Use Case | Security Level | Implementation |
|--------|----------|----------------|----------------|
| **Email/Password** | Standard login | Medium | bcrypt + MFA optional |
| **SSO (SAML 2.0)** | Enterprise customers | High | Keycloak/Auth0 |
| **SSO (OIDC)** | Cloud identity providers | High | OAuth 2.0 + PKCE |
| **API Keys** | Service-to-service | Medium | HMAC-SHA256 |
| **JWT Tokens** | Session management | Medium | RS256 (asymmetric) |
| **MFA (TOTP)** | Enhanced security | High | RFC 6238 |
| **MFA (WebAuthn)** | Hardware keys | Very High | FIDO2 |

### 1.2 Authentication Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION FLOW ARCHITECTURE                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  Client │────►│  API GW /   │────►│   Auth      │────►│  Identity   │   │
│  │         │     │  Load Bal   │     │   Service   │     │  Provider   │   │
│  └─────────┘     └─────────────┘     └──────┬──────┘     │ (Keycloak)  │   │
│                                             │              └─────────────┘   │
│                                             │                                │
│                              ┌──────────────┼──────────────┐                 │
│                              │              │              │                 │
│                              ▼              ▼              ▼                 │
│                        ┌─────────┐    ┌─────────┐    ┌─────────┐            │
│                        │   DB    │    │  Redis  │    │  LDAP   │            │
│                        │(Users)  │    │(Sessions│    │  / AD   │            │
│                        └─────────┘    └─────────┘    └─────────┘            │
│                                                                              │
│  Token Flow:                                                                │
│  ═══════════                                                                │
│  1. Client authenticates → receives Access Token (15 min) + Refresh Token   │
│  2. Client sends Access Token in Authorization header                       │
│  3. API Gateway validates token signature                                   │
│  4. Gateway extracts user info, tenant, permissions                         │
│  5. Request forwarded to services with user context                         │
│  6. Services enforce RBAC based on permissions                              │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.3 Token Structure

#### Access Token (JWT)

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT",
    "kid": "key-id-123"
  },
  "payload": {
    "sub": "user-uuid-123",
    "email": "user@example.com",
    "tenant_id": "tenant-uuid-456",
    "roles": ["property_manager"],
    "permissions": [
      "booking:create",
      "booking:read",
      "booking:update",
      "guest:read",
      "property:read"
    ],
    "property_access": ["prop-1", "prop-2"],
    "iat": 1705312800,
    "exp": 1705313700,
    "jti": "unique-token-id",
    "type": "access"
  }
}
```

#### Refresh Token

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT"
  },
  "payload": {
    "sub": "user-uuid-123",
    "tenant_id": "tenant-uuid-456",
    "jti": "refresh-token-id",
    "type": "refresh",
    "iat": 1705312800,
    "exp": 1707897600
  }
}
```

### 1.4 Session Management

```typescript
// Session configuration
interface SessionConfig {
  accessToken: {
    ttl: 900,           // 15 minutes
    algorithm: 'RS256',
    issuer: 'pms-auth',
    audience: 'pms-api'
  },
  refreshToken: {
    ttl: 2592000,       // 30 days
    rotationEnabled: true,
    reuseDetection: true
  },
  session: {
    maxConcurrent: 5,   // Max sessions per user
    idleTimeout: 1800,  // 30 minutes
    absoluteTimeout: 28800 // 8 hours
  }
}
```

---

## 2. Role-Based Access Control (RBAC)

### 2.1 Role Hierarchy

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ROLE HIERARCHY                                       │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Platform Level (Super Admin)                                               │
│  ═══════════════════════════════                                            │
│  ┌─────────────────────────────────────────────────────────────────────┐   │
│  │                        SUPER_ADMIN                                   │   │
│  │  • Full platform access                                              │   │
│  │  • Tenant management                                                 │   │
│  │  • System configuration                                              │   │
│  │  • Global reporting                                                  │   │
│  └─────────────────────────────────────────────────────────────────────┘   │
│                                    │                                         │
│  Tenant Level                                                               │
│  ═══════════════                                                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐             │
│  │  PORTFOLIO_OWNER│  │  REVENUE_MANAGER│  │  SYSTEM_ADMIN   │             │
│  │                 │  │                 │  │                 │             │
│  │ • All properties│  │ • Rate plans    │  │ • User management│            │
│  │ • All reports   │  │ • Analytics     │  │ • Integrations  │             │
│  │ • Financials    │  │ • Forecasting   │  │ • Settings      │             │
│  └────────┬────────┘  └─────────────────┘  └─────────────────┘             │
│           │                                                                  │
│           ├─────────────────────────────────────────────────────────────┐   │
│           │                                                             │   │
│  ┌────────┴────────┐  ┌─────────────────┐  ┌─────────────────┐         │   │
│  │ PROPERTY_MANAGER│  │  FINANCE_MANAGER│  │  OPERATIONS_MGR │         │   │
│  │                 │  │                 │  │                 │         │   │
│  │ • Bookings      │  │ • Invoicing     │  │ • Housekeeping  │         │   │
│  │ • Guests        │  │ • Payments      │  │ • Maintenance   │         │   │
│  │ • Staff         │  │ • Reporting     │  │ • Tasks         │         │   │
│  └────────┬────────┘  └─────────────────┘  └─────────────────┘         │   │
│           │                                                             │   │
│           ├─────────────────────────────────────────────────────────┐   │   │
│           │                                                         │   │   │
│  ┌────────┴────────┐  ┌─────────────────┐  ┌─────────────────┐     │   │   │
│  │   FRONT_DESK    │  │  HOUSEKEEPING   │  │  MAINTENANCE    │     │   │   │
│  │                 │  │                 │  │                 │     │   │   │
│  │ • Check-in/out  │  │ • Room cleaning │  │ • Repairs       │     │   │   │
│  │ • Reservations  │  │ • Inspections   │  │ • Tickets       │     │   │   │
│  │ • Guest services│  │ • Supplies      │  │ • Vendors       │     │   │   │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘     │   │   │
│                                                                     │   │   │
│  Read-Only Roles                                                    │   │   │
│  ════════════════                                                   │   │   │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐     │   │   │
│  │  AUDITOR        │  │  OWNER          │  │  STAKEHOLDER    │◄────┘   │   │
│  │                 │  │                 │  │                 │         │   │
│  │ • Read all      │  │ • Own property  │  │ • Read reports  │◄────────┘   │
│  │ • Audit trails  │  │ • Statements    │  │ • Dashboards    │◄────────────┘
│  │ • Compliance    │  │ • Performance   │  │ • Analytics     │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘
│
└─────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 System Roles Definition

| Role | Code | Scope | Description |
|------|------|-------|-------------|
| **Super Admin** | `super_admin` | Platform | Full platform access, tenant management |
| **Portfolio Owner** | `portfolio_owner` | Tenant | Full tenant access, all properties |
| **Property Manager** | `property_manager` | Property | Single property management |
| **Front Desk** | `front_desk` | Property | Check-in/out, reservations |
| **Housekeeping** | `housekeeping` | Property | Cleaning, room status |
| **Maintenance** | `maintenance` | Property | Repairs, tickets |
| **Finance Manager** | `finance_manager` | Tenant | Invoicing, payments, reports |
| **Revenue Manager** | `revenue_manager` | Tenant | Pricing, forecasting |
| **Operations Manager** | `operations_manager` | Property | Housekeeping + Maintenance |
| **Auditor** | `auditor` | Tenant | Read-only, audit access |
| **Owner** | `owner` | Property | Own property data only |
| **Stakeholder** | `stakeholder` | Property | Read-only reports |

### 2.3 Permission Matrix

#### Core Permissions

| Permission | Code | Description | Roles |
|------------|------|-------------|-------|
| **Property Management** ||||
| View Properties | `property:read` | View property details | All except external |
| Create Property | `property:create` | Add new property | Portfolio Owner, Super Admin |
| Update Property | `property:update` | Edit property settings | Property Manager+ |
| Delete Property | `property:delete` | Remove property | Portfolio Owner, Super Admin |
| Manage Units | `unit:manage` | CRUD on units | Property Manager+ |
| **Booking Management** ||||
| View Bookings | `booking:read` | View reservations | All staff |
| Create Booking | `booking:create` | Make reservations | Front Desk+ |
| Update Booking | `booking:update` | Modify reservations | Front Desk+ |
| Cancel Booking | `booking:cancel` | Cancel reservations | Property Manager+ |
| Check-in Guest | `booking:checkin` | Process check-in | Front Desk+ |
| Check-out Guest | `booking:checkout` | Process check-out | Front Desk+ |
| Override Rates | `booking:override` | Override pricing | Revenue Manager+ |
| **Guest Management** ||||
| View Guests | `guest:read` | View guest profiles | All staff |
| Create Guest | `guest:create` | Add guest profile | Front Desk+ |
| Update Guest | `guest:update` | Edit guest info | Front Desk+ |
| Delete Guest | `guest:delete` | Remove guest (GDPR) | Property Manager+ |
| View Documents | `guest:document:read` | Access ID docs | Front Desk+ |
| Upload Documents | `guest:document:create` | Upload ID docs | Front Desk+ |
| **Financial** ||||
| View Invoices | `invoice:read` | View invoices | Finance Manager+ |
| Create Invoice | `invoice:create` | Generate invoices | Finance Manager+ |
| Process Payment | `payment:process` | Record payments | Finance Manager+ |
| Refund Payment | `payment:refund` | Process refunds | Finance Manager+ |
| View Reports | `report:read` | Access reports | Finance Manager+ |
| Export Data | `report:export` | Export financials | Finance Manager+ |
| **Operations** ||||
| View Tasks | `task:read` | View housekeeping | Operations+ |
| Create Task | `task:create` | Assign tasks | Operations Manager+ |
| Complete Task | `task:complete` | Mark done | Housekeeping+ |
| View Tickets | `ticket:read` | View maintenance | Operations+ |
| Create Ticket | `ticket:create` | Create tickets | All staff |
| Assign Ticket | `ticket:assign` | Assign to staff | Operations Manager+ |
| **User Management** ||||
| View Users | `user:read` | View staff | Property Manager+ |
| Create User | `user:create` | Add staff | Property Manager+ |
| Update User | `user:update` | Edit staff | Property Manager+ |
| Delete User | `user:delete` | Remove staff | Portfolio Owner+ |
| Manage Roles | `role:manage` | Assign roles | Portfolio Owner+ |
| **System** ||||
| View Audit Logs | `audit:read` | View audit trail | Auditor, Super Admin |
| Configure System | `system:configure` | System settings | Super Admin |
| Manage Integrations | `integration:manage` | API/integrations | System Admin+ |
| View Analytics | `analytics:read` | Advanced analytics | Revenue Manager+ |

### 2.4 Permission Granularity

```typescript
// Permission structure
interface Permission {
  // Resource being accessed
  resource: 'property' | 'unit' | 'booking' | 'guest' | 'invoice' | 
            'payment' | 'task' | 'ticket' | 'user' | 'role' | 'report';
  
  // Action on resource
  action: 'create' | 'read' | 'update' | 'delete' | 'manage' | 
          'checkin' | 'checkout' | 'cancel' | 'override' | 
          'process' | 'refund' | 'export' | 'assign' | 'complete';
  
  // Optional: specific fields (for field-level security)
  fields?: string[];
  
  // Optional: conditions
  conditions?: {
    ownRecordsOnly?: boolean;
    propertyIds?: string[];
    timeWindow?: { start: string; end: string };
  };
}

// Example permissions
const permissions = {
  // Basic read
  'property:read': { resource: 'property', action: 'read' },
  
  // Scoped to specific properties
  'property:read:scoped': { 
    resource: 'property', 
    action: 'read',
    conditions: { propertyIds: ['prop-1', 'prop-2'] }
  },
  
  // With field restrictions
  'guest:read:limited': {
    resource: 'guest',
    action: 'read',
    fields: ['id', 'firstName', 'lastName', 'email'] // No phone, address
  },
  
  // Own records only
  'task:read:own': {
    resource: 'task',
    action: 'read',
    conditions: { ownRecordsOnly: true }
  }
};
```

---

## 3. Access Control Implementation

### 3.1 Middleware Architecture

```typescript
// NestJS Guard implementation
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private permissionsService: PermissionsService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<
      Permission[]
    >(PERMISSIONS_KEY, [context.getHandler(), context.getClass()]);

    if (!requiredPermissions) {
      return true; // No permissions required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const tenantId = request.headers['x-tenant-id'];

    // Check each required permission
    for (const permission of requiredPermissions) {
      const hasPermission = await this.permissionsService.checkPermission(
        user.id,
        tenantId,
        permission,
        {
          propertyId: request.params.propertyId,
          resourceId: request.params.id
        }
      );

      if (!hasPermission) {
        throw new ForbiddenException(
          `Missing permission: ${permission.resource}:${permission.action}`
        );
      }
    }

    return true;
  }
}

// Usage in controller
@Controller('bookings')
@UseGuards(JwtAuthGuard, PermissionsGuard)
export class BookingController {
  
  @Post()
  @RequirePermissions({ resource: 'booking', action: 'create' })
  async create(@Body() dto: CreateBookingDto) {
    // Only users with booking:create can access
  }

  @Get(':id')
  @RequirePermissions({ resource: 'booking', action: 'read' })
  async findOne(@Param('id') id: string) {
    // Only users with booking:read can access
  }

  @Delete(':id')
  @RequirePermissions({ resource: 'booking', action: 'cancel' })
  async cancel(@Param('id') id: string) {
    // Only users with booking:cancel can access
  }
}
```

### 3.2 Property-Level Scoping

```typescript
// Property scope decorator
@Injectable()
export class PropertyScopeGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const targetPropertyId = request.params.propertyId || request.body.propertyId;

    if (!targetPropertyId) {
      return true; // No property scope needed
    }

    // Super admin bypass
    if (user.roles.includes('super_admin')) {
      return true;
    }

    // Check if user has access to this property
    const hasPropertyAccess = user.property_access?.includes(targetPropertyId);
    
    if (!hasPropertyAccess) {
      throw new ForbiddenException('Access denied for this property');
    }

    // Set property context for downstream services
    request.propertyContext = {
      propertyId: targetPropertyId,
      tenantId: user.tenant_id
    };

    return true;
  }
}
```

### 3.3 Data Filtering

```typescript
// Automatic data filtering based on user permissions
@Injectable()
export class DataFilteringInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    return next.handle().pipe(
      map(data => this.filterData(data, user))
    );
  }

  private filterData(data: any, user: any): any {
    // Apply field-level filtering based on permissions
    if (Array.isArray(data)) {
      return data.map(item => this.applyFieldFilter(item, user));
    }
    return this.applyFieldFilter(data, user);
  }

  private applyFieldFilter(item: any, user: any): any {
    // Example: Housekeeping shouldn't see guest payment info
    if (user.roles.includes('housekeeping')) {
      const { paymentInfo, ...filtered } = item;
      return filtered;
    }
    return item;
  }
}
```

---

## 4. Multi-Factor Authentication (MFA)

### 4.1 MFA Methods

| Method | Priority | Setup Complexity | Security Level |
|--------|----------|------------------|----------------|
| **TOTP (Authenticator App)** | 1 | Low | High |
| **SMS** | 2 | Low | Medium |
| **Email** | 3 | Low | Medium |
| **WebAuthn (Hardware Key)** | 4 | Medium | Very High |
| **Biometric** | 5 | High | Very High |

### 4.2 MFA Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    MULTI-FACTOR AUTHENTICATION FLOW                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  Step 1: Primary Authentication                                             │
│  ┌─────────┐     ┌─────────────┐     ┌─────────────┐                       │
│  │  Client │────►│    Login    │────►│   Verify    │                       │
│  │         │     │   Request   │     │ Credentials │                       │
│  └─────────┘     └─────────────┘     └──────┬──────┘                       │
│                                             │                                │
│                                             ▼                                │
│                                      ┌─────────────┐                        │
│                                      │  MFA        │                        │
│                                      │  Enabled?   │                        │
│                                      └──────┬──────┘                        │
│                                             │                                │
│                              ┌──────────────┼──────────────┐                │
│                              │ No           │ Yes          │                │
│                              ▼              ▼              │                │
│                       ┌─────────────┐  ┌─────────────┐    │                │
│                       │ Issue Token │  │ MFA         │    │                │
│                       │             │  │ Challenge   │◄───┘                │
│                       └─────────────┘  └──────┬──────┘                       │
│                                               │                              │
│  Step 2: MFA Verification                     │                              │
│  ┌─────────┐     ┌─────────────┐     ┌────────┴────────┐                    │
│  │  Client │────►│   Enter     │────►│  Verify TOTP/   │                    │
│  │         │     │   MFA Code  │     │  WebAuthn       │                    │
│  └─────────┘     └─────────────┘     └────────┬────────┘                    │
│                                               │                              │
│                                               ▼                              │
│                                        ┌─────────────┐                      │
│                                        │  Valid?     │                      │
│                                        └──────┬──────┘                      │
│                                               │                              │
│                              ┌────────────────┼────────────────┐            │
│                              │ No             │ Yes            │            │
│                              ▼                ▼                │            │
│                       ┌─────────────┐  ┌─────────────┐        │            │
│                       │ Increment   │  │ Issue Token │        │            │
│                       │ Failed      │  │             │        │            │
│                       │ Attempts    │  │             │        │            │
│                       └─────────────┘  └─────────────┘        │            │
│                                                               │            │
└───────────────────────────────────────────────────────────────┴────────────┘
```

### 4.3 MFA Enforcement Policies

```typescript
interface MFAPolicy {
  // Who must use MFA
  requiredFor: {
    roles: string[];           // ['super_admin', 'portfolio_owner']
    permissionLevel: 'all' | 'write' | 'admin';
    externalAccess: boolean;   // Require MFA for external IPs
  };

  // When to challenge
  challengeFrequency: 'every_login' | 'per_session' | 'per_device' | 'risk_based';

  // Risk-based triggers
  riskTriggers: {
    newDevice: boolean;
    newLocation: boolean;
    ipChange: boolean;
    failedAttempts: number;    // Challenge after N failures
    timeOfDay: boolean;        // Off-hours access
  };

  // Grace period for setup
  setupGracePeriodDays: number;

  // Backup codes
  backupCodes: {
    enabled: boolean;
    count: number;
    singleUse: boolean;
  };
}

// Default enterprise policy
const defaultMFAPolicy: MFAPolicy = {
  requiredFor: {
    roles: ['super_admin', 'portfolio_owner', 'finance_manager'],
    permissionLevel: 'admin',
    externalAccess: true
  },
  challengeFrequency: 'risk_based',
  riskTriggers: {
    newDevice: true,
    newLocation: true,
    ipChange: true,
    failedAttempts: 3,
    timeOfDay: true
  },
  setupGracePeriodDays: 7,
  backupCodes: {
    enabled: true,
    count: 10,
    singleUse: true
  }
};
```

---

## 5. Single Sign-On (SSO)

### 5.1 SAML 2.0 Configuration

```typescript
interface SAMLConfig {
  // Service Provider (Us)
  sp: {
    entityId: 'https://api.pms-platform.com/saml/metadata';
    assertionConsumerService: 'https://api.pms-platform.com/saml/acs';
    singleLogoutService: 'https://api.pms-platform.com/saml/sls';
    x509cert: string;  // SP public certificate
  };

  // Identity Provider (Customer)
  idp: {
    entityId: string;  // Customer's IdP entity ID
    singleSignOnService: string;
    singleLogoutService: string;
    x509cert: string;  // IdP public certificate
  };

  // Attribute mapping
  attributeMapping: {
    email: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress';
    firstName: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/givenname';
    lastName: 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/surname';
    groups: 'http://schemas.xmlsoap.org/claims/Group';
  };

  // Security
  security: {
    nameIdEncrypted: boolean;
    authnRequestsSigned: boolean;
    logoutRequestSigned: boolean;
    logoutResponseSigned: boolean;
    signMetadata: boolean;
    wantAssertionsSigned: boolean;
    wantAssertionsEncrypted: boolean;
    wantNameId: boolean;
    wantNameIdEncrypted: boolean;
    requestedAuthnContext: boolean;
    wantXMLValidation: boolean;
    relaxDestinationValidation: boolean;
    destinationStrictlyMatches: boolean;
    allowRepeatAttributeName: boolean;
    rejectUnsolicitedResponsesWithInResponseTo: boolean;
  };
}
```

### 5.2 OIDC Configuration

```typescript
interface OIDCConfig {
  // Provider settings
  issuer: string;  // e.g., "https://accounts.google.com"
  authorizationEndpoint: string;
  tokenEndpoint: string;
  userInfoEndpoint: string;
  jwksUri: string;
  endSessionEndpoint: string;

  // Client settings
  clientId: string;
  clientSecret: string;
  redirectUri: string;
  postLogoutRedirectUri: string;

  // Scopes
  scopes: ['openid', 'profile', 'email', 'groups'];

  // PKCE
  usePKCE: boolean;

  // Claims mapping
  claimsMapping: {
    sub: 'sub';
    email: 'email';
    firstName: 'given_name';
    lastName: 'family_name';
    groups: 'groups';
  };
}
```

### 5.3 SSO Flow

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    SAML SSO AUTHENTICATION FLOW                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  User   │────►│   PMS       │────►│   SAML      │────►│   Identity  │   │
│  │         │     │   Login     │     │   Request   │     │   Provider  │   │
│  │         │     │   Page      │     │   (Authn)   │     │   (IdP)     │   │
│  └─────────┘     └─────────────┘     └─────────────┘     └──────┬──────┘   │
│                                                                  │          │
│                                                                  ▼          │
│                                                           ┌─────────────┐   │
│                                                           │   User      │   │
│                                                           │   Login     │   │
│                                                           │   (IdP)     │   │
│                                                           └──────┬──────┘   │
│                                                                  │          │
│                                                                  ▼          │
│  ┌─────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐   │
│  │  User   │◄────│   Dashboard │◄────│   Create    │◄────│   SAML      │   │
│  │         │     │             │     │   Session   │     │   Response  │   │
│  │         │     │             │     │             │     │   (Assertion)│  │
│  └─────────┘     └─────────────┘     └─────────────┘     └─────────────┘   │
│                                                                              │
│  Key Points:                                                                │
│  • User never sends credentials to PMS                                      │
│  • SAML assertion contains verified identity                                │
│  • PMS creates/updates user based on assertion                              │
│  • Groups can be mapped to roles                                            │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 6. API Security

### 6.1 API Key Authentication

```typescript
interface APIKeyConfig {
  // Key format: pms_live_xxxxxxxxxxxxxxxx (32 chars after prefix)
  prefix: 'pms_live_' | 'pms_test_';
  
  // Header name
  headerName: 'X-API-Key';
  
  // Key storage (hashed)
  storage: 'database';
  
  // Validation
  validation: {
    checkExpiration: true;
    checkTenant: true;
    checkScopes: true;
    rateLimitKey: true;
  };
}

// API Key scopes
enum APIKeyScope {
  READ_BOOKINGS = 'bookings:read',
  WRITE_BOOKINGS = 'bookings:write',
  READ_GUESTS = 'guests:read',
  WRITE_GUESTS = 'guests:write',
  READ_INVOICES = 'invoices:read',
  WRITE_INVOICES = 'invoices:write',
  WEBHOOKS = 'webhooks',
  CHANNEL_MANAGER = 'channel:manage'
}
```

### 6.2 Webhook Security

```typescript
interface WebhookSecurity {
  // Signature verification
  signature: {
    algorithm: 'hmac-sha256';
    headerName: 'X-Webhook-Signature';
    secretRotation: true;
  };

  // Additional headers
  headers: {
    'X-Webhook-ID': string;      // Unique event ID
    'X-Webhook-Timestamp': number; // Unix timestamp
    'X-Webhook-Version': string;   // Schema version
  };

  // Delivery retry
  retry: {
    maxAttempts: 5;
    backoffMultiplier: 2;
    initialDelayMs: 1000;
    maxDelayMs: 30000;
  };

  // IP allowlist (optional)
  ipAllowlist: string[];
}

// Webhook signature verification
function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}
```

---

## 7. Audit & Compliance

### 7.1 Audit Event Types

| Category | Events | Retention |
|----------|--------|-----------|
| **Authentication** | login, logout, failed_login, mfa_challenge, password_change, password_reset | 7 years |
| **Authorization** | permission_denied, role_assigned, role_removed | 7 years |
| **Data Access** | record_viewed, record_exported, report_generated | 3 years |
| **Data Modification** | record_created, record_updated, record_deleted | 7 years |
| **System** | config_change, integration_connected, api_key_created | 7 years |

### 7.2 Audit Log Schema

```typescript
interface AuditLog {
  // Event identification
  id: string;                    // UUID
  eventType: string;             // e.g., "booking.created"
  eventCategory: 'auth' | 'data' | 'system' | 'business';
  severity: 'info' | 'warning' | 'error' | 'critical';
  
  // Actor
  userId?: string;
  userEmail?: string;
  userRole?: string;
  ipAddress: string;
  userAgent: string;
  sessionId: string;
  
  // Target
  tenantId: string;
  propertyId?: string;
  entityType: string;            // e.g., "booking"
  entityId: string;              // e.g., booking UUID
  
  // Action details
  action: 'create' | 'read' | 'update' | 'delete' | 'login' | 'logout';
  previousState?: object;        // Before change
  newState?: object;             // After change
  changes?: Array<{              // Diff view
    field: string;
    oldValue: any;
    newValue: any;
  }>;
  
  // Context
  requestId: string;
  apiEndpoint?: string;
  httpMethod?: string;
  
  // Timing
  occurredAt: Date;              // Event timestamp
  processedAt: Date;             // Logged timestamp
  
  // Integrity
  hash: string;                  // SHA-256 of log entry
  previousHash: string;          // Chain for tamper detection
  
  // GDPR
  dataSubjectId?: string;        // For data subject requests
  retentionUntil: Date;          // When to delete
}
```

### 7.3 Immutable Audit Storage

```sql
-- Audit logs table with append-only constraint
CREATE TABLE audit.logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL,
    event_category VARCHAR(50) NOT NULL,
    severity VARCHAR(20) NOT NULL DEFAULT 'info',
    
    user_id UUID,
    user_email VARCHAR(255),
    ip_address INET NOT NULL,
    user_agent TEXT,
    
    tenant_id UUID NOT NULL,
    property_id UUID,
    entity_type VARCHAR(100),
    entity_id UUID,
    
    action VARCHAR(50) NOT NULL,
    previous_state JSONB,
    new_state JSONB,
    
    request_id VARCHAR(100) NOT NULL,
    
    occurred_at TIMESTAMP WITH TIME ZONE NOT NULL,
    processed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Integrity fields
    hash VARCHAR(64) NOT NULL,
    previous_hash VARCHAR(64),
    
    -- Retention
    retention_until DATE NOT NULL,
    
    -- Constraints
    CONSTRAINT audit_hash_not_null CHECK (hash IS NOT NULL)
);

-- Prevent updates (append-only)
CREATE OR REPLACE FUNCTION audit.prevent_audit_update()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Audit logs cannot be modified';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_logs_no_update
    BEFORE UPDATE OR DELETE ON audit.logs
    FOR EACH ROW
    EXECUTE FUNCTION audit.prevent_audit_update();

-- Hash verification function
CREATE OR REPLACE FUNCTION audit.verify_log_integrity(
    p_from_date TIMESTAMP,
    p_to_date TIMESTAMP
)
RETURNS TABLE (
    log_id UUID,
    is_valid BOOLEAN,
    expected_hash VARCHAR(64),
    actual_hash VARCHAR(64)
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        l.id,
        l.hash = compute_log_hash(l.*) as is_valid,
        compute_log_hash(l.*) as expected_hash,
        l.hash as actual_hash
    FROM audit.logs l
    WHERE l.occurred_at BETWEEN p_from_date AND p_to_date;
END;
$$ LANGUAGE plpgsql;
```

---

## 8. Password Policy

### 8.1 Password Requirements

| Requirement | Setting | Justification |
|-------------|---------|---------------|
| Minimum Length | 12 characters | NIST 800-63B |
| Maximum Length | 128 characters | Prevent DoS |
| Complexity | 3 of 4 categories | Upper, lower, digit, special |
| Dictionary Check | Enabled | Prevent common passwords |
| History | Last 12 passwords | Prevent reuse |
| Maximum Age | 90 days | Enterprise policy |
| Lockout Threshold | 5 failed attempts | Balance security/usability |
| Lockout Duration | 30 minutes | Auto-unlock |

### 8.2 Password Strength Algorithm

```typescript
interface PasswordPolicy {
  minLength: 12;
  maxLength: 128;
  requireUppercase: true;
  requireLowercase: true;
  requireNumbers: true;
  requireSpecialChars: false;  // NIST: special chars not required
  
  // Advanced checks
  checkCommonPasswords: true;
  checkDictionary: true;
  checkLeakedPasswords: true;  // Have I Been Pwned API
  
  // Similarity to personal info
  checkSimilarity: {
    email: true;
    name: true;
    username: true;
  };
  
  // Scoring
  minScore: 3;  // 0-4 scale
}

// zxcvbn-based scoring
function calculatePasswordStrength(password: string, userInputs: string[]): {
  score: number;        // 0-4
  feedback: string[];
  crackTime: string;
} {
  const result = zxcvbn(password, userInputs);
  
  return {
    score: result.score,
    feedback: result.feedback.suggestions,
    crackTime: result.crack_times_display.offline_slow_hashing_1e4_per_second
  };
}
```

---

## 9. Session Security

### 9.1 Session Configuration

```typescript
interface SessionSecurityConfig {
  // Cookie settings
  cookie: {
    name: 'pms_session';
    httpOnly: true;
    secure: true;           // HTTPS only
    sameSite: 'strict';
    maxAge: 28800000;       // 8 hours
    domain: '.pms-platform.com';
  };

  // Token settings
  tokens: {
    accessTokenTTL: 900;     // 15 minutes
    refreshTokenTTL: 2592000; // 30 days
    rotationEnabled: true;
    reuseDetection: true;
  };

  // Session limits
  limits: {
    maxConcurrent: 5;        // Per user
    maxPerIP: 20;           // Per IP address
    idleTimeout: 1800;       // 30 minutes
    absoluteTimeout: 28800;  // 8 hours
  };

  // Security headers
  headers: {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains';
    'X-Frame-Options': 'DENY';
    'X-Content-Type-Options': 'nosniff';
    'Referrer-Policy': 'strict-origin-when-cross-origin';
  };
}
```

### 9.2 Concurrent Session Management

```typescript
@Injectable()
export class SessionService {
  constructor(
    private redis: RedisService,
    private config: ConfigService
  ) {}

  async createSession(
    userId: string,
    tenantId: string,
    deviceInfo: DeviceInfo
  ): Promise<Session> {
    const maxConcurrent = this.config.get('session.maxConcurrent');
    
    // Get existing sessions
    const existingSessions = await this.getUserSessions(userId);
    
    // If at limit, invalidate oldest
    if (existingSessions.length >= maxConcurrent) {
      const sorted = existingSessions.sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
      );
      
      // Remove oldest sessions to make room
      const toRemove = sorted.slice(0, existingSessions.length - maxConcurrent + 1);
      for (const session of toRemove) {
        await this.invalidateSession(session.id, 'max_concurrent_exceeded');
      }
    }
    
    // Create new session
    const session: Session = {
      id: uuid(),
      userId,
      tenantId,
      deviceInfo,
      createdAt: new Date(),
      expiresAt: new Date(Date.now() + this.config.get('session.absoluteTimeout') * 1000)
    };
    
    await this.redis.setex(
      `session:${session.id}`,
      this.config.get('session.absoluteTimeout'),
      JSON.stringify(session)
    );
    
    return session;
  }

  async validateSession(sessionId: string): Promise<Session | null> {
    const sessionData = await this.redis.get(`session:${sessionId}`);
    
    if (!sessionData) {
      return null;
    }
    
    const session: Session = JSON.parse(sessionData);
    
    // Check expiration
    if (new Date() > new Date(session.expiresAt)) {
      await this.invalidateSession(sessionId, 'expired');
      return null;
    }
    
    // Update last activity
    session.lastActivityAt = new Date();
    await this.redis.setex(
      `session:${sessionId}`,
      this.config.get('session.absoluteTimeout'),
      JSON.stringify(session)
    );
    
    return session;
  }
}
```

---

## 10. Security Monitoring

### 10.1 Anomaly Detection

| Anomaly Type | Detection Method | Threshold | Response |
|--------------|------------------|-----------|----------|
| Brute Force | Failed login rate | > 5/min per user | Temporary lockout |
| Credential Stuffing | Failed login rate | > 10/min per IP | CAPTCHA, then block |
| Session Hijacking | IP/User-Agent change | Any change | MFA challenge |
| Impossible Travel | Geo-velocity check | > 500 mph | Block + alert |
| Off-hours Access | Time-based | Outside business hours | Log + notify |
| Privilege Escalation | Role change pattern | Unusual pattern | Alert admin |
| Data Exfiltration | Export volume | > 1000 records | Block + alert |

### 10.2 Security Event Response

```typescript
interface SecurityEventHandler {
  // Event types and responses
  events: {
    'brute_force_detected': {
      action: 'lockout';
      duration: 1800;  // 30 minutes
      notifyAdmin: true;
    };
    'suspicious_login': {
      action: 'mfa_challenge';
      notifyUser: true;
    };
    'privilege_escalation': {
      action: 'block';
      requireApproval: true;
      notifyAdmin: true;
    };
    'data_exfiltration': {
      action: 'block';
      preserveEvidence: true;
      notifyAdmin: true;
      notifyCompliance: true;
    };
  };
}
```

---

## Appendix A: Permission Reference

### A.1 Complete Permission List

```yaml
# Property permissions
property:
  - create
  - read
  - update
  - delete
  - manage  # Full control

# Unit permissions
unit:
  - create
  - read
  - update
  - delete
  - status:update
  - housekeeping:update

# Booking permissions
booking:
  - create
  - read
  - update
  - delete
  - cancel
  - checkin
  - checkout
  - override  # Rate overrides
  - modify:past  # Modify past bookings

# Guest permissions
guest:
  - create
  - read
  - update
  - delete
  - merge
  - document:read
  - document:create
  - document:delete
  - export  # GDPR export

# Financial permissions
invoice:
  - create
  - read
  - update
  - delete
  - send
  - void

payment:
  - process
  - read
  - refund
  - void

# Operations permissions
task:
  - create
  - read
  - update
  - delete
  - assign
  - complete

ticket:
  - create
  - read
  - update
  - delete
  - assign
  - resolve

# User management permissions
user:
  - create
  - read
  - update
  - delete
  - impersonate  # Login as user

role:
  - assign
  - read
  - create
  - update
  - delete

# System permissions
audit:
  - read
  - export

system:
  - configure
  - backup
  - restore

integration:
  - connect
  - disconnect
  - configure

report:
  - read
  - create
  - export
  - schedule

analytics:
  - read
  - export
```

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: Security Architecture Team*
