# Property Management System - API Design

## Executive Summary

This document defines the API architecture for the Property Management System, including REST endpoints, GraphQL schema, authentication, and integration patterns.

---

## 1. API Architecture Overview

### 1.1 API Strategy

| API Type | Use Case | Protocol | Documentation |
|----------|----------|----------|---------------|
| **REST** | CRUD operations, external integrations | HTTP/1.1, HTTP/2 | OpenAPI 3.0 |
| **GraphQL** | Complex queries, mobile apps, dashboards | HTTP/POST | GraphQL Schema |
| **WebSocket** | Real-time updates, notifications | WS/WSS | Event schema |
| **Webhooks** | External system notifications | HTTP/POST | Event catalog |
| **gRPC** | Internal service communication | HTTP/2 | Proto files |

### 1.2 API Gateway Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        API GATEWAY                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐              │
│  │   Kong/AWS  │  │   Rate      │  │   Request   │              │
│  │   API GW    │  │   Limiter   │  │   Router    │              │
│  └──────┬──────┘  └─────────────┘  └─────────────┘              │
│         │                                                        │
│         ▼                                                        │
│  ┌─────────────────────────────────────────────────────────────┐│
│  │                    ROUTING DECISION                          ││
│  │  /api/v1/*        → REST Controllers                        ││
│  │  /graphql         → GraphQL Server                          ││
│  │  /ws/*            → WebSocket Handler                       ││
│  │  /webhooks/*      → Webhook Controller                      ││
│  └─────────────────────────────────────────────────────────────┘│
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2. REST API Design

### 2.1 URL Structure

```
https://api.pms-platform.com/{version}/{resource}/{id}/{subresource}

Examples:
/api/v1/properties
/api/v1/properties/550e8400-e29b-41d4-a716-446655440000
/api/v1/properties/550e8400-e29b-41d4-a716-446655440000/units
/api/v1/bookings/550e8400-e29b-41d4-a716-446655440000/guests
```

### 2.2 HTTP Methods

| Method | Usage | Idempotent |
|--------|-------|------------|
| `GET` | Retrieve resources | Yes |
| `POST` | Create resource | No |
| `PUT` | Full update | Yes |
| `PATCH` | Partial update | No |
| `DELETE` | Remove resource | Yes |

### 2.3 Response Format

```json
{
  "success": true,
  "data": { },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "totalPages": 8
  },
  "links": {
    "self": "/api/v1/properties?page=1",
    "next": "/api/v1/properties?page=2",
    "prev": null,
    "first": "/api/v1/properties?page=1",
    "last": "/api/v1/properties?page=8"
  }
}
```

### 2.4 Error Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request validation failed",
    "details": [
      {
        "field": "email",
        "message": "Invalid email format"
      }
    ],
    "requestId": "req-550e8400-e29b-41d4-a716-446655440000",
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

### 2.5 HTTP Status Codes

| Code | Usage |
|------|-------|
| `200 OK` | Successful GET, PUT, PATCH |
| `201 Created` | Successful POST |
| `204 No Content` | Successful DELETE |
| `400 Bad Request` | Validation error |
| `401 Unauthorized` | Authentication required |
| `403 Forbidden` | Insufficient permissions |
| `404 Not Found` | Resource not found |
| `409 Conflict` | Resource conflict |
| `422 Unprocessable` | Business rule violation |
| `429 Too Many Requests` | Rate limit exceeded |
| `500 Internal Error` | Server error |

---

## 3. Core API Endpoints

### 3.1 Authentication

#### POST /api/v1/auth/login
```json
// Request
{
  "email": "user@example.com",
  "password": "securePassword123",
  "mfaCode": "123456" // optional
}

// Response
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJSUzI1NiIs...",
    "refreshToken": "eyJhbGciOiJSUzI1NiIs...",
    "expiresIn": 3600,
    "tokenType": "Bearer",
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "roles": ["property_manager"],
      "permissions": ["booking:create", "booking:read", ...]
    }
  }
}
```

#### POST /api/v1/auth/refresh
```json
// Request
{
  "refreshToken": "eyJhbGciOiJSUzI1NiIs..."
}

// Response
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOiJSUzI1NiIs...",
    "expiresIn": 3600
  }
}
```

#### POST /api/v1/auth/logout
```json
// Response
{
  "success": true,
  "data": {
    "message": "Successfully logged out"
  }
}
```

#### POST /api/v1/auth/forgot-password
```json
// Request
{
  "email": "user@example.com"
}

// Response
{
  "success": true,
  "data": {
    "message": "Password reset email sent"
  }
}
```

#### POST /api/v1/auth/reset-password
```json
// Request
{
  "token": "reset-token-123",
  "newPassword": "newSecurePassword123"
}
```

#### POST /api/v1/auth/mfa/enable
#### POST /api/v1/auth/mfa/verify
#### POST /api/v1/auth/mfa/disable

---

### 3.2 Properties

#### GET /api/v1/properties
```json
// Query Parameters
// ?page=1&limit=20&status=active&search=downtown&sort=name:asc

// Response
{
  "success": true,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Downtown Hotel",
      "code": "DTH-001",
      "propertyType": "hotel",
      "status": "active",
      "address": {
        "line1": "123 Main St",
        "city": "New York",
        "state": "NY",
        "postalCode": "10001",
        "country": "US"
      },
      "contact": {
        "phone": "+1-555-123-4567",
        "email": "info@downtownhotel.com"
      },
      "settings": {
        "checkInTime": "15:00",
        "checkOutTime": "11:00",
        "timezone": "America/New_York"
      },
      "stats": {
        "totalUnits": 150,
        "occupiedUnits": 120,
        "occupancyRate": 80
      },
      "createdAt": "2023-01-15T10:30:00Z",
      "updatedAt": "2024-01-10T08:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 5
  }
}
```

#### POST /api/v1/properties
```json
// Request
{
  "name": "Uptown Residences",
  "code": "UTR-001",
  "propertyType": "apartment",
  "address": {
    "line1": "456 Park Ave",
    "city": "New York",
    "state": "NY",
    "postalCode": "10022",
    "country": "US"
  },
  "contact": {
    "phone": "+1-555-987-6543",
    "email": "info@uptownresidences.com"
  },
  "settings": {
    "checkInTime": "15:00",
    "checkOutTime": "11:00",
    "timezone": "America/New_York"
  }
}

// Response (201 Created)
{
  "success": true,
  "data": {
    "id": "660f9511-f30c-52e5-b827-557766551111",
    "name": "Uptown Residences",
    "code": "UTR-001",
    "status": "active",
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### GET /api/v1/properties/{id}
```json
// Response
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "Downtown Hotel",
    "code": "DTH-001",
    "propertyType": "hotel",
    "description": "Luxury hotel in the heart of downtown",
    "status": "active",
    "address": {
      "line1": "123 Main St",
      "line2": "Suite 100",
      "city": "New York",
      "state": "NY",
      "postalCode": "10001",
      "country": "US",
      "coordinates": {
        "latitude": 40.7128,
        "longitude": -74.0060
      }
    },
    "contact": {
      "phone": "+1-555-123-4567",
      "email": "info@downtownhotel.com",
      "website": "https://downtownhotel.com"
    },
    "settings": {
      "checkInTime": "15:00",
      "checkOutTime": "11:00",
      "timezone": "America/New_York",
      "currency": "USD",
      "language": "en"
    },
    "amenities": ["wifi", "pool", "gym", "restaurant", "spa"],
    "stats": {
      "totalUnits": 150,
      "totalBuildings": 1,
      "activeUnits": 145,
      "occupiedUnits": 120,
      "occupancyRate": 80,
      "adr": 250.00,
      "revpar": 200.00
    },
    "buildings": [
      {
        "id": "660f9511-f30c-52e5-b827-557766551111",
        "name": "Main Building",
        "floors": 10
      }
    ],
    "createdAt": "2023-01-15T10:30:00Z",
    "updatedAt": "2024-01-10T08:00:00Z"
  }
}
```

#### PUT /api/v1/properties/{id}
#### PATCH /api/v1/properties/{id}
#### DELETE /api/v1/properties/{id}

---

### 3.3 Units

#### GET /api/v1/properties/{propertyId}/units
```json
// Query Parameters
// ?status=vacant&floor=3&unitType=deluxe&page=1&limit=50

// Response
{
  "success": true,
  "data": [
    {
      "id": "770g0622-g41d-63f6-c938-668877662222",
      "unitNumber": "301",
      "name": "Deluxe King Room",
      "unitType": {
        "id": "880h1733-h52e-74g7-d049-779988773333",
        "name": "Deluxe King",
        "category": "deluxe"
      },
      "floor": 3,
      "status": "vacant",
      "housekeepingStatus": "clean",
      "maxOccupancy": 2,
      "amenities": ["king_bed", "city_view", "mini_bar"],
      "lastCleanedAt": "2024-01-15T09:00:00Z",
      "maintenanceUntil": null
    }
  ],
  "meta": {
    "page": 1,
    "limit": 50,
    "total": 45
  }
}
```

#### POST /api/v1/properties/{propertyId}/units
```json
// Request
{
  "unitNumber": "401",
  "unitTypeId": "880h1733-h52e-74g7-d049-779988773333",
  "floor": 4,
  "maxOccupancy": 2,
  "amenities": ["king_bed", "ocean_view", "balcony"]
}
```

#### PATCH /api/v1/units/{id}/status
```json
// Request
{
  "status": "maintenance",
  "maintenanceReason": "HVAC repair",
  "maintenanceUntil": "2024-01-20"
}

// Response
{
  "success": true,
  "data": {
    "id": "770g0622-g41d-63f6-c938-668877662222",
    "status": "maintenance",
    "maintenanceReason": "HVAC repair",
    "maintenanceUntil": "2024-01-20",
    "updatedAt": "2024-01-15T10:30:00Z"
  }
}
```

#### PATCH /api/v1/units/{id}/housekeeping
```json
// Request
{
  "status": "clean",
  "cleanedBy": "user-123",
  "notes": "Deep clean completed"
}
```

---

### 3.4 Bookings / Reservations

#### GET /api/v1/bookings
```json
// Query Parameters
// ?propertyId=550e8400-e29b-41d4-a716-446655440000&status=confirmed&checkInFrom=2024-02-01&checkInTo=2024-02-28&page=1&limit=20

// Response
{
  "success": true,
  "data": [
    {
      "id": "990i2844-i63f-85h8-e150-880099884444",
      "confirmationNumber": "DTH-2024-000123",
      "propertyId": "550e8400-e29b-41d4-a716-446655440000",
      "status": "confirmed",
      "primaryGuest": {
        "id": "aa0j3955-j74g-96i9-f261-991100995555",
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane.smith@example.com",
        "phone": "+1-555-000-1111"
      },
      "checkIn": "2024-02-15",
      "checkOut": "2024-02-18",
      "nights": 3,
      "units": [
        {
          "id": "770g0622-g41d-63f6-c938-668877662222",
          "unitNumber": "301",
          "unitType": "Deluxe King"
        }
      ],
      "guests": {
        "adults": 2,
        "children": 0,
        "infants": 0
      },
      "pricing": {
        "subtotal": 750.00,
        "taxes": 75.00,
        "fees": 50.00,
        "discounts": 0,
        "total": 875.00,
        "paid": 875.00,
        "balance": 0
      },
      "source": "direct",
      "specialRequests": "Late check-in requested",
      "bookedAt": "2024-01-10T14:30:00Z",
      "bookedBy": {
        "id": "user-123",
        "name": "John Agent"
      }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 150
  }
}
```

#### POST /api/v1/bookings
```json
// Request
{
  "propertyId": "550e8400-e29b-41d4-a716-446655440000",
  "primaryGuest": {
    "firstName": "Jane",
    "lastName": "Smith",
    "email": "jane.smith@example.com",
    "phone": "+1-555-000-1111"
  },
  "checkIn": "2024-02-15",
  "checkOut": "2024-02-18",
  "unitTypeId": "880h1733-h52e-74g7-d049-779988773333",
  "unitId": "770g0622-g41d-63f6-c938-668877662222", // optional - auto-assign if null
  "guests": {
    "adults": 2,
    "children": 0,
    "infants": 0
  },
  "ratePlanId": "rate-plan-123",
  "specialRequests": "Late check-in requested",
  "source": "direct"
}

// Response (201 Created)
{
  "success": true,
  "data": {
    "id": "990i2844-i63f-85h8-e150-880099884444",
    "confirmationNumber": "DTH-2024-000123",
    "status": "confirmed",
    "pricing": {
      "subtotal": 750.00,
      "taxes": 75.00,
      "fees": 50.00,
      "total": 875.00,
      "balance": 875.00
    },
    "createdAt": "2024-01-15T10:30:00Z"
  }
}
```

#### GET /api/v1/bookings/{id}
#### PUT /api/v1/bookings/{id}
#### PATCH /api/v1/bookings/{id}

#### POST /api/v1/bookings/{id}/checkin
```json
// Request
{
  "actualCheckIn": "2024-02-15T16:30:00Z",
  "checkedInBy": "user-123",
  "idVerified": true,
  "idDocumentType": "passport",
  "idDocumentNumber": "AB123456"
}

// Response
{
  "success": true,
  "data": {
    "id": "990i2844-i63f-85h8-e150-880099884444",
    "status": "checked_in",
    "actualCheckIn": "2024-02-15T16:30:00Z",
    "checkedInBy": "user-123"
  }
}
```

#### POST /api/v1/bookings/{id}/checkout
#### POST /api/v1/bookings/{id}/cancel
```json
// Request
{
  "reason": "Guest request",
  "cancellationFee": 0,
  "refundAmount": 875.00
}
```

#### GET /api/v1/bookings/{id}/history

---

### 3.5 Availability

#### GET /api/v1/availability
```json
// Query Parameters
// ?propertyId=550e8400-e29b-41d4-a716-446655440000&unitTypeId=880h1733-h52e-74g7-d049-779988773333&from=2024-02-01&to=2024-02-28

// Response
{
  "success": true,
  "data": {
    "propertyId": "550e8400-e29b-41d4-a716-446655440000",
    "unitTypeId": "880h1733-h52e-74g7-d049-779988773333",
    "dateRange": {
      "from": "2024-02-01",
      "to": "2024-02-28"
    },
    "days": [
      {
        "date": "2024-02-01",
        "available": true,
        "totalUnits": 20,
        "availableUnits": 5,
        "rate": 250.00,
        "currency": "USD",
        "restrictions": {
          "minStay": 1,
          "maxStay": 14,
          "closedToArrival": false,
          "closedToDeparture": false
        }
      }
    ]
  }
}
```

#### GET /api/v1/availability/calendar
```json
// Returns calendar view for all unit types
// Response
{
  "success": true,
  "data": {
    "propertyId": "550e8400-e29b-41d4-a716-446655440000",
    "month": "2024-02",
    "unitTypes": [
      {
        "id": "880h1733-h52e-74g7-d049-779988773333",
        "name": "Deluxe King",
        "days": [
          {
            "date": "2024-02-01",
            "availableUnits": 5,
            "rate": 250.00
          }
        ]
      }
    ]
  }
}
```

---

### 3.6 Guests

#### GET /api/v1/guests
```json
// Query Parameters
// ?search=john&guestType=vip&page=1&limit=20

// Response
{
  "success": true,
  "data": [
    {
      "id": "aa0j3955-j74g-96i9-f261-991100995555",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "phone": "+1-555-222-3333",
      "guestType": "vip",
      "totalStays": 15,
      "totalNights": 45,
      "totalRevenue": 12500.00,
      "lastStayDate": "2024-01-05",
      "preferences": {
        "roomType": "suite",
        "floorPreference": "high",
        "smoking": false
      },
      "isVip": true,
      "vipNotes": "Prefers quiet rooms",
      "createdAt": "2022-03-15T10:00:00Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 5000
  }
}
```

#### POST /api/v1/guests
#### GET /api/v1/guests/{id}
#### PUT /api/v1/guests/{id}
#### GET /api/v1/guests/{id}/history
```json
// Response
{
  "success": true,
  "data": {
    "stays": [
      {
        "reservationId": "990i2844-i63f-85h8-e150-880099884444",
        "propertyName": "Downtown Hotel",
        "checkIn": "2024-01-01",
        "checkOut": "2024-01-05",
        "nights": 4,
        "totalAmount": 1200.00,
        "rating": 5
      }
    ],
    "stats": {
      "totalStays": 15,
      "totalNights": 45,
      "favoriteProperty": "Downtown Hotel",
      "averageSpend": 833.33
    }
  }
}
```

#### GET /api/v1/guests/{id}/communications

---

### 3.7 Financial

#### GET /api/v1/invoices
```json
// Query Parameters
// ?status=overdue&from=2024-01-01&to=2024-01-31

// Response
{
  "success": true,
  "data": [
    {
      "id": "bb1k4066-k85h-07j0-g372-002211006666",
      "invoiceNumber": "INV-2024-001234",
      "reservationId": "990i2844-i63f-85h8-e150-880099884444",
      "guestName": "Jane Smith",
      "status": "paid",
      "issueDate": "2024-01-15",
      "dueDate": "2024-02-15",
      "total": 875.00,
      "amountPaid": 875.00,
      "balanceDue": 0,
      "currency": "USD"
    }
  ]
}
```

#### POST /api/v1/invoices
#### GET /api/v1/invoices/{id}
#### POST /api/v1/invoices/{id}/send
#### POST /api/v1/invoices/{id}/payments
```json
// Request
{
  "amount": 875.00,
  "paymentMethod": "credit_card",
  "cardToken": "tok_visa_123",
  "notes": "Full payment"
}

// Response
{
  "success": true,
  "data": {
    "paymentId": "cc2l5177-l96i-18k1-h483-113322117777",
    "status": "completed",
    "transactionId": "txn_1234567890",
    "amount": 875.00,
    "processedAt": "2024-01-15T10:30:00Z"
  }
}
```

#### GET /api/v1/payments
#### GET /api/v1/payments/{id}
#### POST /api/v1/payments/{id}/refund

---

### 3.8 Operations

#### GET /api/v1/housekeeping/tasks
```json
// Query Parameters
// ?date=2024-01-15&status=pending&assignedTo=user-123

// Response
{
  "success": true,
  "data": [
    {
      "id": "dd3n6299-n08k-20l2-j594-224433228888",
      "unitId": "770g0622-g41d-63f6-c938-668877662222",
      "unitNumber": "301",
      "taskType": "cleaning",
      "priority": "normal",
      "status": "pending",
      "scheduledDate": "2024-01-15",
      "estimatedMinutes": 30,
      "checklist": [
        {"item": "Change sheets", "completed": false},
        {"item": "Clean bathroom", "completed": false},
        {"item": "Restock amenities", "completed": false}
      ]
    }
  ]
}
```

#### POST /api/v1/housekeeping/tasks
#### PATCH /api/v1/housekeeping/tasks/{id}/start
#### PATCH /api/v1/housekeeping/tasks/{id}/complete

#### GET /api/v1/maintenance/tickets
```json
// Response
{
  "success": true,
  "data": [
    {
      "id": "ee4o7300-o19l-31m3-k605-335544339999",
      "ticketNumber": "MT-2024-001",
      "unitId": "770g0622-g41d-63f6-c938-668877662222",
      "unitNumber": "301",
      "category": "plumbing",
      "priority": "high",
      "title": "Leaking faucet",
      "description": "Bathroom sink faucet is leaking",
      "status": "open",
      "reportedAt": "2024-01-15T08:00:00Z",
      "reportedBy": "Housekeeping",
      "slaHours": 24,
      "slaDeadline": "2024-01-16T08:00:00Z"
    }
  ]
}
```

#### POST /api/v1/maintenance/tickets
#### PATCH /api/v1/maintenance/tickets/{id}/assign
#### PATCH /api/v1/maintenance/tickets/{id}/complete

---

### 3.9 Reporting

#### GET /api/v1/reports/occupancy
```json
// Query Parameters
// ?propertyId=550e8400-e29b-41d4-a716-446655440000&from=2024-01-01&to=2024-01-31&groupBy=day

// Response
{
  "success": true,
  "data": {
    "propertyId": "550e8400-e29b-41d4-a716-446655440000",
    "period": {
      "from": "2024-01-01",
      "to": "2024-01-31"
    },
    "summary": {
      "averageOccupancy": 78.5,
      "totalRoomNights": 4650,
      "soldRoomNights": 3650
    },
    "breakdown": [
      {
        "date": "2024-01-01",
        "totalUnits": 150,
        "occupiedUnits": 120,
        "occupancyRate": 80.0,
        "adr": 245.00,
        "revpar": 196.00
      }
    ]
  }
}
```

#### GET /api/v1/reports/revenue
#### GET /api/v1/reports/guests
#### POST /api/v1/reports/custom

---

### 3.10 Users & Roles

#### GET /api/v1/users
#### POST /api/v1/users
#### GET /api/v1/users/{id}
#### PUT /api/v1/users/{id}
#### DELETE /api/v1/users/{id}

#### GET /api/v1/roles
```json
// Response
{
  "success": true,
  "data": [
    {
      "id": "ff5p8411-p20m-42n4-l716-446655440000",
      "name": "Property Manager",
      "type": "system",
      "description": "Full access to property operations",
      "permissions": [
        "property:read",
        "property:update",
        "booking:create",
        "booking:read",
        "booking:update",
        "guest:read",
        "guest:update",
        "financial:read",
        "report:read"
      ],
      "userCount": 5
    }
  ]
}
```

#### POST /api/v1/roles
#### GET /api/v1/roles/{id}
#### PUT /api/v1/roles/{id}
#### DELETE /api/v1/roles/{id}

#### GET /api/v1/permissions
```json
// Response
{
  "success": true,
  "data": [
    {
      "key": "booking:create",
      "name": "Create Bookings",
      "module": "booking",
      "action": "create",
      "requires2fa": false
    }
  ]
}
```

---

## 4. GraphQL API

### 4.1 Schema Overview

```graphql
# Core types
type Property {
  id: ID!
  name: String!
  code: String
  propertyType: PropertyType!
  status: PropertyStatus!
  address: Address!
  contact: ContactInfo
  settings: PropertySettings
  stats: PropertyStats
  buildings: [Building!]!
  unitTypes: [UnitType!]!
  units(filters: UnitFilters): [Unit!]!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type Booking {
  id: ID!
  confirmationNumber: String!
  property: Property!
  status: BookingStatus!
  primaryGuest: Guest!
  additionalGuests: [Guest!]!
  checkIn: Date!
  checkOut: Date!
  nights: Int!
  units: [BookingUnit!]!
  pricing: PricingInfo!
  source: BookingSource!
  specialRequests: String
  history: [BookingHistory!]!
  createdAt: DateTime!
}

type Guest {
  id: ID!
  firstName: String!
  lastName: String!
  email: String
  phone: String
  guestType: GuestType!
  totalStays: Int!
  totalRevenue: Float!
  preferences: JSON
  isVip: Boolean!
  stays: [StayHistory!]!
}

# Queries
type Query {
  # Properties
  properties(filters: PropertyFilters, pagination: PaginationInput): PropertyConnection!
  property(id: ID!): Property
  
  # Bookings
  bookings(filters: BookingFilters, pagination: PaginationInput): BookingConnection!
  booking(id: ID!): Booking
  
  # Guests
  guests(filters: GuestFilters, pagination: PaginationInput): GuestConnection!
  guest(id: ID!): Guest
  
  # Availability
  availability(input: AvailabilityInput!): AvailabilityResult!
  calendar(input: CalendarInput!): CalendarResult!
  
  # Reports
  occupancyReport(input: ReportInput!): OccupancyReport!
  revenueReport(input: ReportInput!): RevenueReport!
  
  # Users
  me: User!
  users(filters: UserFilters): [User!]!
}

# Mutations
type Mutation {
  # Auth
  login(input: LoginInput!): AuthPayload!
  refreshToken(token: String!): AuthPayload!
  logout: Boolean!
  
  # Bookings
  createBooking(input: CreateBookingInput!): Booking!
  updateBooking(id: ID!, input: UpdateBookingInput!): Booking!
  cancelBooking(id: ID!, input: CancelBookingInput!): Booking!
  checkIn(id: ID!, input: CheckInInput!): Booking!
  checkOut(id: ID!, input: CheckOutInput!): Booking!
  
  # Properties
  createProperty(input: CreatePropertyInput!): Property!
  updateProperty(id: ID!, input: UpdatePropertyInput!): Property!
  
  # Guests
  createGuest(input: CreateGuestInput!): Guest!
  updateGuest(id: ID!, input: UpdateGuestInput!): Guest!
  mergeGuests(sourceId: ID!, targetId: ID!): Guest!
  
  # Operations
  createMaintenanceTicket(input: CreateMaintenanceTicketInput!): MaintenanceTicket!
  updateMaintenanceTicket(id: ID!, input: UpdateMaintenanceTicketInput!): MaintenanceTicket!
  assignHousekeepingTask(id: ID!, userId: ID!): HousekeepingTask!
  completeHousekeepingTask(id: ID!, input: CompleteTaskInput!): HousekeepingTask!
}

# Subscriptions
type Subscription {
  bookingUpdated(propertyId: ID): Booking!
  unitStatusChanged(propertyId: ID): Unit!
  maintenanceTicketUpdated(propertyId: ID): MaintenanceTicket!
  notificationReceived: Notification!
}
```

### 4.2 Example Queries

```graphql
# Get property with availability
query GetPropertyWithAvailability($id: ID!, $from: Date!, $to: Date!) {
  property(id: $id) {
    id
    name
    stats {
      occupancyRate
      adr
      revpar
    }
    unitTypes {
      id
      name
      availability(from: $from, to: $to) {
        date
        availableUnits
        rate
      }
    }
  }
}

# Create booking with guest
mutation CreateBookingWithGuest($input: CreateBookingInput!) {
  createBooking(input: $input) {
    id
    confirmationNumber
    status
    pricing {
      total
      balance
    }
    primaryGuest {
      id
      firstName
      lastName
    }
  }
}

# Subscribe to booking updates
subscription OnBookingUpdated($propertyId: ID!) {
  bookingUpdated(propertyId: $propertyId) {
    id
    status
    pricing {
      balance
    }
  }
}
```

---

## 5. WebSocket API

### 5.1 Connection

```javascript
// Connect to WebSocket
const ws = new WebSocket('wss://api.pms-platform.com/ws');

// Authenticate
ws.send(JSON.stringify({
  type: 'auth',
  token: 'Bearer eyJhbGciOiJSUzI1NiIs...'
}));

// Subscribe to events
ws.send(JSON.stringify({
  type: 'subscribe',
  channels: ['bookings:property-123', 'units:property-123']
}));
```

### 5.2 Event Types

```json
{
  "type": "booking.created",
  "timestamp": "2024-01-15T10:30:00Z",
  "tenantId": "tenant-123",
  "propertyId": "property-123",
  "data": {
    "bookingId": "booking-456",
    "confirmationNumber": "DTH-2024-000123",
    "guestName": "Jane Smith",
    "checkIn": "2024-02-15",
    "checkOut": "2024-02-18",
    "totalAmount": 875.00
  }
}

{
  "type": "unit.status_changed",
  "timestamp": "2024-01-15T10:30:00Z",
  "tenantId": "tenant-123",
  "propertyId": "property-123",
  "data": {
    "unitId": "unit-789",
    "unitNumber": "301",
    "previousStatus": "vacant",
    "newStatus": "occupied",
    "bookingId": "booking-456"
  }
}
```

---

## 6. Webhook API

### 6.1 Webhook Events

| Event | Description | Payload |
|-------|-------------|---------|
| `booking.created` | New booking created | Booking details |
| `booking.confirmed` | Booking confirmed | Booking + payment |
| `booking.cancelled` | Booking cancelled | Booking + reason |
| `booking.checked_in` | Guest checked in | Booking + timestamp |
| `booking.checked_out` | Guest checked out | Booking + invoice |
| `payment.received` | Payment processed | Payment details |
| `payment.failed` | Payment failed | Error details |
| `unit.maintenance` | Unit under maintenance | Unit + reason |
| `guest.created` | New guest profile | Guest details |

### 6.2 Webhook Payload Structure

```json
{
  "eventId": "evt-550e8400-e29b-41d4-a716-446655440000",
  "eventType": "booking.created",
  "timestamp": "2024-01-15T10:30:00Z",
  "tenantId": "tenant-123",
  "webhookId": "whk-123",
  "data": {
    "booking": {
      "id": "booking-456",
      "confirmationNumber": "DTH-2024-000123",
      "status": "confirmed"
    },
    "guest": {
      "id": "guest-789",
      "firstName": "Jane",
      "lastName": "Smith"
    }
  }
}
```

### 6.3 Webhook Configuration

```http
POST /api/v1/webhooks
{
  "url": "https://partner.com/webhooks/pms",
  "events": ["booking.created", "booking.confirmed", "payment.received"],
  "secret": "whsec_...",
  "active": true,
  "metadata": {
    "description": "Booking.com integration"
  }
}
```

---

## 7. Rate Limiting

### 7.1 Limits by Tier

| Tier | Requests/Min | Burst | Concurrent |
|------|-------------|-------|------------|
| Free | 100 | 150 | 10 |
| Standard | 1,000 | 1,500 | 50 |
| Professional | 10,000 | 15,000 | 200 |
| Enterprise | 100,000 | 150,000 | 1,000 |

### 7.2 Rate Limit Headers

```http
HTTP/1.1 200 OK
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642245600
X-RateLimit-Retry-After: 60
```

---

## 8. API Versioning

### 8.1 Version Strategy

| Method | Example | Use Case |
|--------|---------|----------|
| URL Path | `/api/v1/bookings` | Recommended |
| Header | `Accept-Version: v1` | Alternative |
| Query Param | `?version=1` | Deprecated |

### 8.2 Deprecation Policy

- New versions released annually
- Previous version supported for 12 months
- Deprecation notice 6 months in advance
- Sunset date in API responses

```http
Deprecation: true
Sunset: Sat, 01 Jan 2025 00:00:00 GMT
Link: </api/v2/bookings>; rel="successor-version"
```

---

## 9. SDK & Client Libraries

### 9.1 Official SDKs

| Language | Package | Status |
|----------|---------|--------|
| JavaScript/TypeScript | `@pms-platform/sdk` | Available |
| Python | `pms-platform` | Available |
| PHP | `pms-platform/sdk` | Available |
| Java | `com.pms-platform:sdk` | In Development |
| Go | `github.com/pms-platform/sdk-go` | In Development |

### 9.2 JavaScript SDK Example

```typescript
import { PMSClient } from '@pms-platform/sdk';

const client = new PMSClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.pms-platform.com',
  version: 'v1'
});

// Create booking
const booking = await client.bookings.create({
  propertyId: 'prop-123',
  primaryGuest: {
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com'
  },
  checkIn: '2024-02-15',
  checkOut: '2024-02-18',
  unitTypeId: 'type-456'
});

// Subscribe to updates
client.webhooks.on('booking.created', (event) => {
  console.log('New booking:', event.data);
});
```

---

## Appendix A: OpenAPI Specification

```yaml
openapi: 3.0.3
info:
  title: Property Management System API
  description: Enterprise-grade PMS API for hospitality operators
  version: 1.0.0
  contact:
    name: API Support
    email: api-support@pms-platform.com
  license:
    name: Proprietary
    
servers:
  - url: https://api.pms-platform.com/v1
    description: Production
  - url: https://api-staging.pms-platform.com/v1
    description: Staging
    
security:
  - bearerAuth: []
  - apiKeyAuth: []

paths:
  /auth/login:
    post:
      summary: Authenticate user
      tags: [Authentication]
      security: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/LoginRequest'
      responses:
        200:
          description: Successful authentication
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AuthResponse'
        401:
          description: Invalid credentials
          
  /properties:
    get:
      summary: List properties
      tags: [Properties]
      parameters:
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: limit
          in: query
          schema:
            type: integer
            default: 20
            maximum: 100
        - name: status
          in: query
          schema:
            type: string
            enum: [active, inactive, maintenance]
      responses:
        200:
          description: List of properties
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PropertyListResponse'
    post:
      summary: Create property
      tags: [Properties]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreatePropertyRequest'
      responses:
        201:
          description: Property created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/PropertyResponse'

components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
    apiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
      
  schemas:
    LoginRequest:
      type: object
      required: [email, password]
      properties:
        email:
          type: string
          format: email
        password:
          type: string
          minLength: 8
        mfaCode:
          type: string
          pattern: '^[0-9]{6}$'
          
    AuthResponse:
      type: object
      properties:
        success:
          type: boolean
        data:
          type: object
          properties:
            accessToken:
              type: string
            refreshToken:
              type: string
            expiresIn:
              type: integer
            user:
              $ref: '#/components/schemas/User'
              
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
        firstName:
          type: string
        lastName:
          type: string
        roles:
          type: array
          items:
            type: string
            
    Property:
      type: object
      properties:
        id:
          type: string
          format: uuid
        name:
          type: string
        code:
          type: string
        propertyType:
          type: string
          enum: [hotel, apartment, residence, mixed_use]
        status:
          type: string
          enum: [active, inactive, maintenance, closed]
        address:
          $ref: '#/components/schemas/Address'
        contact:
          $ref: '#/components/schemas/ContactInfo'
        createdAt:
          type: string
          format: date-time
          
    Address:
      type: object
      properties:
        line1:
          type: string
        line2:
          type: string
        city:
          type: string
        state:
          type: string
        postalCode:
          type: string
        country:
          type: string
          minLength: 2
          maxLength: 2
          
    ContactInfo:
      type: object
      properties:
        phone:
          type: string
        email:
          type: string
          format: email
        website:
          type: string
          format: uri
```

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: API Architecture Team*
