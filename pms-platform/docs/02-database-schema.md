# Property Management System - Database Schema

## Executive Summary

This document defines the complete database schema for the enterprise Property Management System. The schema is designed for multi-tenancy, scalability, and compliance with hospitality industry standards.

---

## 1. Schema Overview

### 1.1 Database Structure

```sql
-- Core schemas
CREATE SCHEMA IF NOT EXISTS tenant;      -- Tenant management
CREATE SCHEMA IF NOT EXISTS identity;    -- Users, roles, permissions
CREATE SCHEMA IF NOT EXISTS property;    -- Properties, units, buildings
CREATE SCHEMA IF NOT EXISTS booking;     -- Reservations, availability
CREATE SCHEMA IF NOT EXISTS guest;       -- Guest profiles, preferences
CREATE SCHEMA IF NOT EXISTS financial;   -- Invoicing, payments, taxes
CREATE SCHEMA IF NOT EXISTS operations;  -- Housekeeping, maintenance
CREATE SCHEMA IF NOT EXISTS audit;       -- Immutable audit logs
CREATE SCHEMA IF NOT EXISTS system;      -- Configuration, settings
```

### 1.2 Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Tables | snake_case, plural | `booking_reservations` |
| Columns | snake_case | `created_at` |
| Primary Keys | `id` (UUID) | `550e8400-e29b-41d4-a716-446655440000` |
| Foreign Keys | `{table}_id` | `property_id` |
| Indexes | `idx_{table}_{columns}` | `idx_bookings_tenant_dates` |
| Constraints | `chk_{table}_{rule}` | `chk_units_status` |

---

## 2. Core Tables

### 2.1 Tenant Management

```sql
-- Tenants table (platform-level)
CREATE TABLE tenant.tenants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    schema_name VARCHAR(63) UNIQUE, -- NULL for shared schema
    
    -- Subscription & Billing
    plan VARCHAR(50) NOT NULL DEFAULT 'standard',
    billing_email VARCHAR(255),
    billing_address JSONB,
    tax_id VARCHAR(100),
    
    -- Settings
    settings JSONB DEFAULT '{}',
    features_enabled JSONB DEFAULT '[]',
    
    -- Branding
    logo_url TEXT,
    primary_color VARCHAR(7),
    favicon_url TEXT,
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    suspended_at TIMESTAMP,
    suspension_reason TEXT,
    
    -- Limits
    max_properties INTEGER DEFAULT 10,
    max_users INTEGER DEFAULT 50,
    max_units INTEGER DEFAULT 500,
    
    -- Metadata
    timezone VARCHAR(100) DEFAULT 'UTC',
    default_currency CHAR(3) DEFAULT 'USD',
    default_language CHAR(2) DEFAULT 'en',
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_tenant_status CHECK (status IN ('active', 'suspended', 'cancelled')),
    CONSTRAINT chk_tenant_plan CHECK (plan IN ('starter', 'standard', 'professional', 'enterprise'))
);

-- Tenant domains (for white-labeling)
CREATE TABLE tenant.domains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    domain VARCHAR(255) NOT NULL UNIQUE,
    is_primary BOOLEAN DEFAULT false,
    ssl_enabled BOOLEAN DEFAULT true,
    verified_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(tenant_id, domain)
);

-- Tenant API keys
CREATE TABLE tenant.api_keys (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    name VARCHAR(255) NOT NULL,
    key_hash VARCHAR(255) NOT NULL,
    scopes JSONB DEFAULT '[]',
    expires_at TIMESTAMP,
    last_used_at TIMESTAMP,
    created_by UUID NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    revoked_at TIMESTAMP
);

-- Indexes
CREATE INDEX idx_tenants_status ON tenant.tenants(status);
CREATE INDEX idx_tenants_plan ON tenant.tenants(plan);
CREATE INDEX idx_domains_tenant ON tenant.domains(tenant_id);
CREATE INDEX idx_api_keys_tenant ON tenant.api_keys(tenant_id);
```

### 2.2 Identity & Access Management

```sql
-- Users (global across platform)
CREATE TABLE identity.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    
    -- Profile
    email VARCHAR(255) NOT NULL,
    email_verified_at TIMESTAMP,
    phone VARCHAR(50),
    phone_verified_at TIMESTAMP,
    
    -- Name
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    display_name VARCHAR(255),
    
    -- Auth
    password_hash VARCHAR(255),
    mfa_enabled BOOLEAN DEFAULT false,
    mfa_secret_encrypted TEXT,
    mfa_backup_codes JSONB,
    
    -- Avatar
    avatar_url TEXT,
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    last_login_at TIMESTAMP,
    last_login_ip INET,
    failed_login_attempts INTEGER DEFAULT 0,
    locked_until TIMESTAMP,
    
    -- Preferences
    timezone VARCHAR(100),
    language CHAR(2),
    date_format VARCHAR(20),
    time_format VARCHAR(10),
    
    -- Notifications
    email_notifications JSONB DEFAULT '{"bookings": true, "tasks": true, "system": true}',
    push_notifications JSONB DEFAULT '{"bookings": true, "tasks": true}',
    
    -- Metadata
    employee_id VARCHAR(100),
    department VARCHAR(100),
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    
    -- Constraints
    CONSTRAINT chk_user_status CHECK (status IN ('active', 'inactive', 'suspended', 'locked')),
    UNIQUE(tenant_id, email)
);

-- Roles
CREATE TABLE identity.roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    
    name VARCHAR(100) NOT NULL,
    description TEXT,
    
    -- Role type
    type VARCHAR(50) NOT NULL DEFAULT 'custom', -- system, custom
    
    -- Permissions (JSON array of permission keys)
    permissions JSONB NOT NULL DEFAULT '[]',
    
    -- Scope
    property_scoped BOOLEAN DEFAULT false, -- If true, role is per-property
    
    -- UI Customization
    dashboard_layout JSONB,
    default_landing_page VARCHAR(255),
    
    -- Status
    is_system BOOLEAN DEFAULT false, -- Cannot be deleted
    is_default BOOLEAN DEFAULT false, -- Auto-assigned to new users
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    
    UNIQUE(tenant_id, name),
    CONSTRAINT chk_role_type CHECK (type IN ('system', 'custom'))
);

-- User-Role assignments (with property scope)
CREATE TABLE identity.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES identity.users(id),
    role_id UUID NOT NULL REFERENCES identity.roles(id),
    property_id UUID, -- NULL for tenant-wide role
    
    assigned_by UUID NOT NULL,
    assigned_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP,
    
    UNIQUE(user_id, role_id, property_id)
);

-- Permission definitions (reference table)
CREATE TABLE identity.permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    key VARCHAR(100) UNIQUE NOT NULL, -- e.g., "booking:create"
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    module VARCHAR(50) NOT NULL, -- booking, property, financial, etc.
    action VARCHAR(50) NOT NULL, -- create, read, update, delete, approve
    
    requires_2fa BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Sessions
CREATE TABLE identity.sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES identity.users(id),
    
    -- Session data
    token_hash VARCHAR(255) NOT NULL,
    refresh_token_hash VARCHAR(255),
    
    -- Device info
    device_type VARCHAR(50),
    device_name VARCHAR(255),
    browser VARCHAR(100),
    os VARCHAR(100),
    ip_address INET,
    
    -- Location
    country_code CHAR(2),
    city VARCHAR(100),
    
    -- Timing
    started_at TIMESTAMP DEFAULT NOW(),
    last_activity_at TIMESTAMP DEFAULT NOW(),
    expires_at TIMESTAMP NOT NULL,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    revoked_at TIMESTAMP,
    revoked_reason VARCHAR(100)
);

-- Password reset tokens
CREATE TABLE identity.password_resets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES identity.users(id),
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_tenant ON identity.users(tenant_id);
CREATE INDEX idx_users_email ON identity.users(email);
CREATE INDEX idx_users_status ON identity.users(status);
CREATE INDEX idx_roles_tenant ON identity.roles(tenant_id);
CREATE INDEX idx_user_roles_user ON identity.user_roles(user_id);
CREATE INDEX idx_user_roles_role ON identity.user_roles(role_id);
CREATE INDEX idx_sessions_user ON identity.sessions(user_id);
CREATE INDEX idx_sessions_token ON identity.sessions(token_hash);
CREATE INDEX idx_sessions_expires ON identity.sessions(expires_at);
```

### 2.3 Property Management

```sql
-- Properties
CREATE TABLE property.properties (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    
    -- Basic Info
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50), -- Internal reference code
    description TEXT,
    property_type VARCHAR(50) NOT NULL, -- hotel, apartment, residence, mixed_use
    
    -- Branding
    brand_id UUID,
    logo_url TEXT,
    
    -- Address
    address_line1 VARCHAR(255) NOT NULL,
    address_line2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state_province VARCHAR(100),
    postal_code VARCHAR(20),
    country_code CHAR(2) NOT NULL,
    
    -- Location
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    timezone VARCHAR(100),
    
    -- Contact
    phone VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(255),
    
    -- Settings
    checkin_time TIME DEFAULT '15:00',
    checkout_time TIME DEFAULT '11:00',
    cancellation_policy TEXT,
    
    -- Features
    amenities JSONB DEFAULT '[]',
    services JSONB DEFAULT '[]',
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    opened_at DATE,
    closed_at DATE,
    
    -- Metadata
    star_rating DECIMAL(2, 1),
    total_units INTEGER DEFAULT 0,
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    
    CONSTRAINT chk_property_status CHECK (status IN ('active', 'inactive', 'maintenance', 'closed')),
    CONSTRAINT chk_property_type CHECK (property_type IN ('hotel', 'apartment', 'residence', 'mixed_use', 'villa', 'hostel'))
);

-- Buildings (for multi-building properties)
CREATE TABLE property.buildings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    property_id UUID NOT NULL REFERENCES property.properties(id),
    
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50),
    description TEXT,
    
    -- Address (if different from property)
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    
    -- Structure
    floors INTEGER DEFAULT 1,
    has_elevator BOOLEAN DEFAULT false,
    has_parking BOOLEAN DEFAULT false,
    
    -- Status
    status VARCHAR(50) DEFAULT 'active',
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);

-- Floors
CREATE TABLE property.floors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    building_id UUID NOT NULL REFERENCES property.buildings(id),
    
    floor_number INTEGER NOT NULL,
    name VARCHAR(100),
    
    -- Layout
    layout_image_url TEXT,
    
    created_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(building_id, floor_number)
);

-- Unit Types (room types, apartment types)
CREATE TABLE property.unit_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    property_id UUID NOT NULL REFERENCES property.properties(id),
    
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50),
    description TEXT,
    
    -- Categorization
    category VARCHAR(50), -- standard, deluxe, suite, etc.
    
    -- Capacity
    max_occupancy INTEGER NOT NULL DEFAULT 2,
    max_adults INTEGER NOT NULL DEFAULT 2,
    max_children INTEGER DEFAULT 0,
    
    -- Physical
    size_sqm DECIMAL(8, 2),
    size_sqft DECIMAL(8, 2),
    bed_configuration JSONB, -- [{"type": "king", "count": 1}]
    
    -- Amenities
    amenities JSONB DEFAULT '[]',
    
    -- Media
    images JSONB DEFAULT '[]',
    floor_plan_url TEXT,
    
    -- Default settings
    default_rate DECIMAL(12, 2),
    min_stay_nights INTEGER DEFAULT 1,
    max_stay_nights INTEGER,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    is_bookable BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);

-- Units (individual rooms, apartments)
CREATE TABLE property.units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    property_id UUID NOT NULL REFERENCES property.properties(id),
    building_id UUID REFERENCES property.buildings(id),
    floor_id UUID REFERENCES property.floors(id),
    unit_type_id UUID NOT NULL REFERENCES property.unit_types(id),
    
    -- Identification
    unit_number VARCHAR(50) NOT NULL,
    name VARCHAR(255),
    
    -- Location
    floor_number INTEGER,
    
    -- Features
    has_balcony BOOLEAN DEFAULT false,
    view_type VARCHAR(50), -- city, garden, pool, sea, etc.
    
    -- Accessibility
    is_accessible BOOLEAN DEFAULT false,
    is_connecting BOOLEAN DEFAULT false,
    connecting_unit_id UUID,
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'vacant',
    -- vacant, occupied, dirty, cleaning, maintenance, out_of_order
    
    -- Maintenance
    maintenance_reason TEXT,
    maintenance_until DATE,
    
    -- Housekeeping
    housekeeping_status VARCHAR(50) DEFAULT 'clean',
    -- clean, dirty, inspected, cleaning_in_progress
    last_cleaned_at TIMESTAMP,
    
    -- Ownership (for mixed-use)
    owner_id UUID,
    owner_revenue_share DECIMAL(5, 2), -- percentage
    
    -- IoT
    smart_lock_id VARCHAR(100),
    thermostat_id VARCHAR(100),
    
    -- Notes
    internal_notes TEXT,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    
    CONSTRAINT chk_unit_status CHECK (status IN ('vacant', 'occupied', 'dirty', 'cleaning', 'maintenance', 'out_of_order')),
    CONSTRAINT chk_housekeeping_status CHECK (housekeeping_status IN ('clean', 'dirty', 'inspected', 'cleaning_in_progress')),
    UNIQUE(property_id, unit_number)
);

-- Unit status history (for analytics)
CREATE TABLE property.unit_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    unit_id UUID NOT NULL REFERENCES property.units(id),
    
    previous_status VARCHAR(50),
    new_status VARCHAR(50) NOT NULL,
    
    changed_by UUID NOT NULL,
    changed_at TIMESTAMP DEFAULT NOW(),
    reason TEXT
);

-- Amenities reference table
CREATE TABLE property.amenities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    key VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50), -- general, room, bathroom, kitchen, etc.
    icon VARCHAR(100),
    
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_properties_tenant ON property.properties(tenant_id);
CREATE INDEX idx_properties_status ON property.properties(status);
CREATE INDEX idx_buildings_property ON property.buildings(property_id);
CREATE INDEX idx_floors_building ON property.floors(building_id);
CREATE INDEX idx_unit_types_property ON property.unit_types(property_id);
CREATE INDEX idx_units_property ON property.units(property_id);
CREATE INDEX idx_units_type ON property.units(unit_type_id);
CREATE INDEX idx_units_status ON property.units(status);
CREATE INDEX idx_units_housekeeping ON property.units(housekeeping_status);
CREATE INDEX idx_unit_status_history_unit ON property.unit_status_history(unit_id);
CREATE INDEX idx_unit_status_history_changed ON property.unit_status_history(changed_at);
```

### 2.4 Booking & Reservations

```sql
-- Rate Plans
CREATE TABLE booking.rate_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    property_id UUID NOT NULL REFERENCES property.properties(id),
    
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50),
    description TEXT,
    
    -- Pricing
    base_rate DECIMAL(12, 2) NOT NULL,
    currency CHAR(3) NOT NULL,
    
    -- Restrictions
    min_stay INTEGER DEFAULT 1,
    max_stay INTEGER,
    min_advance_booking INTEGER, -- days
    max_advance_booking INTEGER, -- days
    
    -- Policies
    cancellation_policy TEXT,
    deposit_policy TEXT,
    
    -- Applicability
    applicable_unit_types JSONB, -- array of unit_type_ids
    applicable_days JSONB DEFAULT '[0,1,2,3,4,5,6]', -- days of week
    
    -- Channels
    sell_on_direct BOOLEAN DEFAULT true,
    sell_on_ota JSONB DEFAULT '[]', -- which OTAs
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    valid_from DATE,
    valid_until DATE,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);

-- Seasonal Rates
CREATE TABLE booking.seasonal_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    rate_plan_id UUID NOT NULL REFERENCES booking.rate_plans(id),
    
    name VARCHAR(255),
    
    -- Period
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    
    -- Days of week
    days_of_week JSONB DEFAULT '[0,1,2,3,4,5,6]',
    
    -- Pricing
    rate_multiplier DECIMAL(5, 2) DEFAULT 1.00, -- e.g., 1.50 for 50% increase
    fixed_rate DECIMAL(12, 2),
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Availability Calendar (materialized view recommended for performance)
CREATE TABLE booking.availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL REFERENCES property.properties(id),
    unit_type_id UUID NOT NULL REFERENCES property.unit_types(id),
    date DATE NOT NULL,
    
    -- Availability
    total_units INTEGER NOT NULL,
    available_units INTEGER NOT NULL,
    booked_units INTEGER DEFAULT 0,
    blocked_units INTEGER DEFAULT 0,
    
    -- Pricing for this date
    rate DECIMAL(12, 2),
    
    -- Restrictions
    closed_to_arrival BOOLEAN DEFAULT false,
    closed_to_departure BOOLEAN DEFAULT false,
    min_stay INTEGER,
    max_stay INTEGER,
    
    -- Metadata
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE(property_id, unit_type_id, date)
);

-- Reservations
CREATE TABLE booking.reservations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    property_id UUID NOT NULL REFERENCES property.properties(id),
    
    -- Booking reference
    confirmation_number VARCHAR(50) UNIQUE NOT NULL,
    
    -- Guest
    primary_guest_id UUID NOT NULL,
    
    -- Dates
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    nights INTEGER NOT NULL,
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'confirmed',
    -- tentative, confirmed, checked_in, checked_out, cancelled, no_show
    
    -- Source
    source VARCHAR(50) NOT NULL DEFAULT 'direct',
    -- direct, booking_com, airbnb, expedia, phone, walk_in, etc.
    channel_manager_id VARCHAR(100),
    ota_reservation_id VARCHAR(255),
    
    -- Rate
    rate_plan_id UUID REFERENCES booking.rate_plans(id),
    currency CHAR(3) NOT NULL,
    
    -- Pricing
    subtotal DECIMAL(12, 2) NOT NULL,
    taxes_total DECIMAL(12, 2) DEFAULT 0,
    fees_total DECIMAL(12, 2) DEFAULT 0,
    discounts_total DECIMAL(12, 2) DEFAULT 0,
    total_amount DECIMAL(12, 2) NOT NULL,
    amount_paid DECIMAL(12, 2) DEFAULT 0,
    balance_due DECIMAL(12, 2) NOT NULL,
    
    -- Guests
    adult_count INTEGER NOT NULL DEFAULT 1,
    child_count INTEGER DEFAULT 0,
    infant_count INTEGER DEFAULT 0,
    
    -- Purpose
    purpose VARCHAR(50), -- leisure, business, group, etc.
    
    -- Special requests
    special_requests TEXT,
    internal_notes TEXT,
    
    -- Check-in/out
    actual_check_in TIMESTAMP,
    actual_check_out TIMESTAMP,
    checked_in_by UUID,
    checked_out_by UUID,
    
    -- Cancellation
    cancelled_at TIMESTAMP,
    cancelled_by UUID,
    cancellation_reason TEXT,
    cancellation_fee DECIMAL(12, 2),
    
    -- Metadata
    booked_at TIMESTAMP DEFAULT NOW(),
    booked_by UUID,
    modified_at TIMESTAMP,
    modified_by UUID,
    
    -- Constraints
    CONSTRAINT chk_reservation_status CHECK (status IN ('tentative', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show')),
    CONSTRAINT chk_reservation_source CHECK (source IN ('direct', 'booking_com', 'airbnb', 'expedia', 'phone', 'walk_in', 'email', 'agent', 'corporate')),
    CONSTRAINT chk_checkout_after_checkin CHECK (check_out > check_in)
);

-- Reservation Units (for multi-unit bookings)
CREATE TABLE booking.reservation_units (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    reservation_id UUID NOT NULL REFERENCES booking.reservations(id),
    unit_id UUID REFERENCES property.units(id),
    unit_type_id UUID NOT NULL REFERENCES property.unit_types(id),
    
    -- Dates (can differ from main reservation)
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    
    -- Pricing
    rate_per_night DECIMAL(12, 2) NOT NULL,
    subtotal DECIMAL(12, 2) NOT NULL,
    
    -- Status
    status VARCHAR(50) DEFAULT 'confirmed',
    
    -- Guest info (if different from primary)
    guest_id UUID,
    guest_name VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Reservation Guests (additional guests)
CREATE TABLE booking.reservation_guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    reservation_id UUID NOT NULL REFERENCES booking.reservations(id),
    guest_id UUID,
    
    -- If not registered guest
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    
    -- Role
    is_primary BOOLEAN DEFAULT false,
    
    -- Documents
    document_type VARCHAR(50),
    document_number VARCHAR(100),
    document_issued_by VARCHAR(100),
    document_expiry DATE,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Reservation History
CREATE TABLE booking.reservation_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    reservation_id UUID NOT NULL REFERENCES booking.reservations(id),
    
    action VARCHAR(50) NOT NULL, -- created, modified, cancelled, checked_in, etc.
    previous_values JSONB,
    new_values JSONB,
    
    performed_by UUID NOT NULL,
    performed_at TIMESTAMP DEFAULT NOW(),
    notes TEXT
);

-- Group Bookings
CREATE TABLE booking.group_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    
    name VARCHAR(255) NOT NULL,
    contact_person_id UUID,
    
    -- Group details
    group_type VARCHAR(50), -- corporate, wedding, tour, etc.
    expected_count INTEGER,
    
    -- Status
    status VARCHAR(50) DEFAULT 'prospect',
    
    -- Financial
    total_rooms INTEGER,
    total_amount DECIMAL(12, 2),
    deposit_required DECIMAL(12, 2),
    deposit_paid DECIMAL(12, 2),
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_rate_plans_property ON booking.rate_plans(property_id);
CREATE INDEX idx_seasonal_rates_plan ON booking.seasonal_rates(rate_plan_id);
CREATE INDEX idx_availability_lookup ON booking.availability(property_id, unit_type_id, date);
CREATE INDEX idx_reservations_tenant ON booking.reservations(tenant_id);
CREATE INDEX idx_reservations_property ON booking.reservations(property_id);
CREATE INDEX idx_reservations_guest ON booking.reservations(primary_guest_id);
CREATE INDEX idx_reservations_dates ON booking.reservations(check_in, check_out);
CREATE INDEX idx_reservations_status ON booking.reservations(status);
CREATE INDEX idx_reservations_conf ON booking.reservations(confirmation_number);
CREATE INDEX idx_reservation_units_res ON booking.reservation_units(reservation_id);
CREATE INDEX idx_reservation_history_res ON booking.reservation_history(reservation_id);
```

### 2.5 Guest Management

```sql
-- Guest Profiles
CREATE TABLE guest.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    
    -- Personal Info
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255),
    phone VARCHAR(50),
    phone_country_code VARCHAR(10),
    
    -- Address
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state_province VARCHAR(100),
    postal_code VARCHAR(20),
    country_code CHAR(2),
    
    -- Identity
    date_of_birth DATE,
    nationality CHAR(2),
    gender VARCHAR(20),
    
    -- Documents
    document_type VARCHAR(50),
    document_number VARCHAR(100),
    document_issued_by VARCHAR(100),
    document_expiry DATE,
    document_image_url TEXT,
    
    -- Preferences
    preferences JSONB DEFAULT '{}',
    -- { "room_type": "suite", "floor_preference": "high", "smoking": false }
    
    -- Special needs
    dietary_requirements TEXT,
    accessibility_needs TEXT,
    
    -- Classification
    guest_type VARCHAR(50) DEFAULT 'regular',
    -- regular, vip, repeat, corporate, blacklisted
    
    -- VIP/Blacklist
    is_vip BOOLEAN DEFAULT false,
    vip_notes TEXT,
    is_blacklisted BOOLEAN DEFAULT false,
    blacklist_reason TEXT,
    blacklisted_at TIMESTAMP,
    blacklisted_by UUID,
    
    -- Corporate
    company_id UUID,
    company_name VARCHAR(255),
    
    -- Statistics
    total_stays INTEGER DEFAULT 0,
    total_nights INTEGER DEFAULT 0,
    total_revenue DECIMAL(12, 2) DEFAULT 0,
    last_stay_date DATE,
    
    -- Marketing
    marketing_consent BOOLEAN DEFAULT false,
    marketing_consent_at TIMESTAMP,
    email_subscribed BOOLEAN DEFAULT true,
    
    -- Source
    source VARCHAR(50) DEFAULT 'direct',
    referred_by UUID,
    
    -- Notes
    internal_notes TEXT,
    
    -- Merge tracking
    merged_into_id UUID,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,
    
    CONSTRAINT chk_guest_type CHECK (guest_type IN ('regular', 'vip', 'repeat', 'corporate', 'blacklisted'))
);

-- Guest Documents (GDPR-compliant storage)
CREATE TABLE guest.documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    guest_id UUID NOT NULL REFERENCES guest.profiles(id),
    
    document_type VARCHAR(50) NOT NULL, -- passport, id_card, drivers_license, visa
    document_number VARCHAR(100),
    
    -- File storage
    file_url TEXT NOT NULL,
    file_name VARCHAR(255),
    file_size INTEGER,
    mime_type VARCHAR(100),
    
    -- Encryption
    encryption_key_id VARCHAR(100),
    
    -- Verification
    verified_at TIMESTAMP,
    verified_by UUID,
    
    -- Retention (GDPR)
    retention_until DATE,
    
    uploaded_at TIMESTAMP DEFAULT NOW(),
    uploaded_by UUID NOT NULL
);

-- Guest Stay History
CREATE TABLE guest.stay_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    guest_id UUID NOT NULL REFERENCES guest.profiles(id),
    reservation_id UUID NOT NULL,
    
    property_id UUID NOT NULL,
    unit_id UUID,
    
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    nights INTEGER NOT NULL,
    
    -- Financial
    total_amount DECIMAL(12, 2),
    
    -- Feedback
    rating INTEGER,
    review TEXT,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Guest Communication History
CREATE TABLE guest.communications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    guest_id UUID NOT NULL REFERENCES guest.profiles(id),
    
    communication_type VARCHAR(50) NOT NULL, -- email, sms, phone, in_person
    direction VARCHAR(20) NOT NULL, -- inbound, outbound
    
    subject VARCHAR(255),
    content TEXT,
    
    -- For emails
    email_status VARCHAR(50), -- sent, delivered, opened, bounced
    
    -- For calls
    call_duration INTEGER, -- seconds
    
    sent_at TIMESTAMP DEFAULT NOW(),
    sent_by UUID
);

-- Companies (for corporate guests)
CREATE TABLE guest.companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255),
    tax_id VARCHAR(100),
    
    -- Address
    address_line1 VARCHAR(255),
    address_line2 VARCHAR(255),
    city VARCHAR(100),
    state_province VARCHAR(100),
    postal_code VARCHAR(20),
    country_code CHAR(2),
    
    -- Contact
    email VARCHAR(255),
    phone VARCHAR(50),
    website VARCHAR(255),
    
    -- Billing
    billing_contact_name VARCHAR(255),
    billing_email VARCHAR(255),
    payment_terms INTEGER, -- days
    credit_limit DECIMAL(12, 2),
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    
    -- Rates
    contracted_rates JSONB,
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_guests_tenant ON guest.profiles(tenant_id);
CREATE INDEX idx_guests_email ON guest.profiles(email);
CREATE INDEX idx_guests_name ON guest.profiles(last_name, first_name);
CREATE INDEX idx_guests_type ON guest.profiles(guest_type);
CREATE INDEX idx_guests_company ON guest.profiles(company_id);
CREATE INDEX idx_guest_documents_guest ON guest.documents(guest_id);
CREATE INDEX idx_stay_history_guest ON guest.stay_history(guest_id);
CREATE INDEX idx_communications_guest ON guest.communications(guest_id);
```

### 2.6 Financial Management

```sql
-- Invoices
CREATE TABLE financial.invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenant.tenants(id),
    property_id UUID NOT NULL,
    
    invoice_number VARCHAR(100) UNIQUE NOT NULL,
    
    -- Links
    reservation_id UUID,
    guest_id UUID,
    company_id UUID,
    
    -- Type
    invoice_type VARCHAR(50) NOT NULL DEFAULT 'guest',
    -- guest, owner, corporate, refund, credit_note
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'draft',
    -- draft, sent, paid, overdue, cancelled, refunded
    
    -- Dates
    issue_date DATE NOT NULL,
    due_date DATE NOT NULL,
    paid_at TIMESTAMP,
    
    -- Amounts
    subtotal DECIMAL(12, 2) NOT NULL,
    tax_total DECIMAL(12, 2) DEFAULT 0,
    discount_total DECIMAL(12, 2) DEFAULT 0,
    total DECIMAL(12, 2) NOT NULL,
    amount_paid DECIMAL(12, 2) DEFAULT 0,
    balance_due DECIMAL(12, 2) NOT NULL,
    
    -- Currency
    currency CHAR(3) NOT NULL,
    exchange_rate DECIMAL(10, 6) DEFAULT 1,
    
    -- Notes
    notes TEXT,
    internal_notes TEXT,
    
    -- Metadata
    created_by UUID NOT NULL,
    created_at TIMESTAMP DEFAULT NOW(),
    sent_at TIMESTAMP,
    sent_to TEXT,
    
    CONSTRAINT chk_invoice_status CHECK (status IN ('draft', 'sent', 'partial', 'paid', 'overdue', 'cancelled', 'refunded'))
);

-- Invoice Line Items
CREATE TABLE financial.invoice_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    invoice_id UUID NOT NULL REFERENCES financial.invoices(id),
    
    -- Item details
    description TEXT NOT NULL,
    item_type VARCHAR(50), -- accommodation, tax, fee, service, etc.
    
    -- Quantity & Price
    quantity DECIMAL(10, 2) DEFAULT 1,
    unit_price DECIMAL(12, 2) NOT NULL,
    
    -- Discounts
    discount_percent DECIMAL(5, 2) DEFAULT 0,
    discount_amount DECIMAL(12, 2) DEFAULT 0,
    
    -- Taxes
    tax_percent DECIMAL(5, 2) DEFAULT 0,
    tax_amount DECIMAL(12, 2) DEFAULT 0,
    
    -- Total
    subtotal DECIMAL(12, 2) NOT NULL,
    total DECIMAL(12, 2) NOT NULL,
    
    -- Links
    reservation_id UUID,
    service_id UUID,
    
    -- Date range (for accommodation)
    date_from DATE,
    date_to DATE,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Payments
CREATE TABLE financial.payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    
    -- Links
    invoice_id UUID REFERENCES financial.invoices(id),
    reservation_id UUID,
    guest_id UUID,
    
    -- Payment details
    amount DECIMAL(12, 2) NOT NULL,
    currency CHAR(3) NOT NULL,
    
    -- Method
    payment_method VARCHAR(50) NOT NULL,
    -- credit_card, debit_card, cash, bank_transfer, check, digital_wallet, etc.
    
    -- Credit card (tokenized)
    card_last_four CHAR(4),
    card_brand VARCHAR(50),
    card_token VARCHAR(255),
    
    -- Transaction
    transaction_id VARCHAR(255),
    authorization_code VARCHAR(100),
    
    -- Status
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    -- pending, completed, failed, refunded, voided
    
    -- Gateway
    payment_gateway VARCHAR(50), -- stripe, adyen, paypal
    gateway_response JSONB,
    
    -- Refund info
    refunded_amount DECIMAL(12, 2) DEFAULT 0,
    refund_reason TEXT,
    
    -- Metadata
    processed_at TIMESTAMP,
    processed_by UUID,
    notes TEXT,
    
    created_at TIMESTAMP DEFAULT NOW(),
    
    CONSTRAINT chk_payment_status CHECK (status IN ('pending', 'completed', 'failed', 'refunded', 'voided'))
);

-- Taxes
CREATE TABLE financial.taxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    
    name VARCHAR(255) NOT NULL,
    code VARCHAR(50),
    
    -- Rate
    rate_percent DECIMAL(5, 2) NOT NULL,
    
    -- Type
    tax_type VARCHAR(50), -- vat, sales_tax, city_tax, tourist_tax, etc.
    
    -- Applicability
    applicable_to JSONB DEFAULT '["accommodation", "services"]',
    
    -- Rules
    is_compound BOOLEAN DEFAULT false,
    is_inclusive BOOLEAN DEFAULT false,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    valid_from DATE,
    valid_until DATE,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Deposits
CREATE TABLE financial.deposits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    reservation_id UUID NOT NULL,
    
    amount DECIMAL(12, 2) NOT NULL,
    currency CHAR(3) NOT NULL,
    
    -- Status
    status VARCHAR(50) DEFAULT 'held',
    -- held, released, forfeited, applied
    
    -- Collection
    collected_at TIMESTAMP,
    collected_by UUID,
    payment_method VARCHAR(50),
    
    -- Release
    released_at TIMESTAMP,
    released_by UUID,
    release_reason TEXT,
    
    -- Forfeiture
    forfeited_at TIMESTAMP,
    forfeited_amount DECIMAL(12, 2),
    forfeiture_reason TEXT,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Owner Statements (for managed properties)
CREATE TABLE financial.owner_statements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    owner_id UUID NOT NULL,
    
    statement_number VARCHAR(100) UNIQUE NOT NULL,
    
    -- Period
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    
    -- Summary
    total_revenue DECIMAL(12, 2) DEFAULT 0,
    total_expenses DECIMAL(12, 2) DEFAULT 0,
    management_fee DECIMAL(12, 2) DEFAULT 0,
    net_amount DECIMAL(12, 2) DEFAULT 0,
    
    -- Status
    status VARCHAR(50) DEFAULT 'draft',
    -- draft, sent, paid
    
    sent_at TIMESTAMP,
    paid_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Owner Statement Line Items
CREATE TABLE financial.owner_statement_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    statement_id UUID NOT NULL REFERENCES financial.owner_statements(id),
    
    item_type VARCHAR(50) NOT NULL, -- revenue, expense
    description TEXT NOT NULL,
    
    unit_id UUID,
    reservation_id UUID,
    
    amount DECIMAL(12, 2) NOT NULL,
    owner_share DECIMAL(12, 2) NOT NULL,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_invoices_tenant ON financial.invoices(tenant_id);
CREATE INDEX idx_invoices_reservation ON financial.invoices(reservation_id);
CREATE INDEX idx_invoices_status ON financial.invoices(status);
CREATE INDEX idx_invoices_dates ON financial.invoices(issue_date, due_date);
CREATE INDEX idx_invoice_items_invoice ON financial.invoice_items(invoice_id);
CREATE INDEX idx_payments_invoice ON financial.payments(invoice_id);
CREATE INDEX idx_payments_status ON financial.payments(status);
CREATE INDEX idx_taxes_property ON financial.taxes(property_id);
CREATE INDEX idx_deposits_reservation ON financial.deposits(reservation_id);
CREATE INDEX idx_owner_statements_owner ON financial.owner_statements(owner_id);
```

### 2.7 Operations

```sql
-- Housekeeping Tasks
CREATE TABLE operations.housekeeping_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    
    unit_id UUID NOT NULL REFERENCES property.units(id),
    
    -- Task details
    task_type VARCHAR(50) NOT NULL,
    -- cleaning, inspection, deep_clean, maintenance_prep
    
    priority VARCHAR(20) DEFAULT 'normal',
    -- low, normal, high, urgent
    
    -- Status
    status VARCHAR(50) DEFAULT 'pending',
    -- pending, in_progress, completed, skipped
    
    -- Assignment
    assigned_to UUID,
    assigned_by UUID,
    assigned_at TIMESTAMP,
    
    -- Scheduling
    scheduled_date DATE NOT NULL,
    scheduled_time TIME,
    estimated_minutes INTEGER,
    
    -- Execution
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    
    -- Checklist
    checklist JSONB DEFAULT '[]',
    -- [{"item": "Change sheets", "completed": true}, ...]
    
    -- Notes
    notes TEXT,
    issues_found TEXT,
    
    -- Verification
    verified_by UUID,
    verified_at TIMESTAMP,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Maintenance Tickets
CREATE TABLE operations.maintenance_tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    
    ticket_number VARCHAR(100) UNIQUE NOT NULL,
    
    -- Location
    unit_id UUID REFERENCES property.units(id),
    area VARCHAR(100), -- if not unit-specific
    
    -- Issue
    category VARCHAR(50) NOT NULL,
    -- plumbing, electrical, hvac, appliance, structural, cosmetic, other
    
    priority VARCHAR(20) DEFAULT 'medium',
    -- low, medium, high, emergency
    
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    
    -- Reporter
    reported_by UUID,
    reporter_name VARCHAR(255),
    reporter_contact VARCHAR(100),
    reported_at TIMESTAMP DEFAULT NOW(),
    
    -- Status
    status VARCHAR(50) DEFAULT 'open',
    -- open, assigned, in_progress, on_hold, completed, cancelled
    
    -- Assignment
    assigned_to UUID,
    assigned_team VARCHAR(100),
    
    -- Scheduling
    scheduled_date DATE,
    scheduled_time TIME,
    
    -- Execution
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    
    -- Resolution
    resolution_notes TEXT,
    resolution_category VARCHAR(50),
    
    -- Costs
    estimated_cost DECIMAL(12, 2),
    actual_cost DECIMAL(12, 2),
    
    -- SLA
    sla_hours INTEGER,
    sla_deadline TIMESTAMP,
    sla_met BOOLEAN,
    
    -- Images
    images JSONB DEFAULT '[]',
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    CONSTRAINT chk_maintenance_status CHECK (status IN ('open', 'assigned', 'in_progress', 'on_hold', 'completed', 'cancelled'))
);

-- Maintenance Comments/Updates
CREATE TABLE operations.maintenance_comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    ticket_id UUID NOT NULL REFERENCES operations.maintenance_tickets(id),
    
    comment TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT false,
    
    created_by UUID,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Task Templates (for recurring tasks)
CREATE TABLE operations.task_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    task_type VARCHAR(50) NOT NULL,
    
    -- Recurrence
    recurrence_type VARCHAR(50), -- daily, weekly, monthly
    recurrence_config JSONB,
    
    -- Default values
    default_priority VARCHAR(20) DEFAULT 'normal',
    default_assignee UUID,
    estimated_minutes INTEGER,
    
    checklist_template JSONB DEFAULT '[]',
    
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Inventory/Supplies
CREATE TABLE operations.inventory_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    property_id UUID NOT NULL,
    
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    
    -- Stock
    current_quantity INTEGER DEFAULT 0,
    min_quantity INTEGER DEFAULT 0,
    max_quantity INTEGER,
    reorder_point INTEGER,
    
    -- Unit
    unit_of_measure VARCHAR(50), -- piece, box, liter, kg
    
    -- Location
    storage_location VARCHAR(255),
    
    -- Supplier
    supplier_id UUID,
    supplier_sku VARCHAR(100),
    
    -- Cost
    unit_cost DECIMAL(12, 2),
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_housekeeping_property ON operations.housekeeping_tasks(property_id);
CREATE INDEX idx_housekeeping_unit ON operations.housekeeping_tasks(unit_id);
CREATE INDEX idx_housekeeping_status ON operations.housekeeping_tasks(status);
CREATE INDEX idx_housekeeping_assigned ON operations.housekeeping_tasks(assigned_to);
CREATE INDEX idx_housekeeping_date ON operations.housekeeping_tasks(scheduled_date);
CREATE INDEX idx_maintenance_property ON operations.maintenance_tickets(property_id);
CREATE INDEX idx_maintenance_status ON operations.maintenance_tickets(status);
CREATE INDEX idx_maintenance_priority ON operations.maintenance_tickets(priority);
CREATE INDEX idx_maintenance_assigned ON operations.maintenance_tickets(assigned_to);
```

### 2.8 Audit & Logging

```sql
-- Audit Logs (immutable)
CREATE TABLE audit.logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL,
    
    -- Event details
    event_type VARCHAR(100) NOT NULL,
    event_category VARCHAR(50) NOT NULL,
    -- auth, data, system, business
    
    -- Actor
    user_id UUID,
    user_email VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    
    -- Target
    entity_type VARCHAR(100), -- reservation, guest, payment, etc.
    entity_id UUID,
    
    -- Changes
    action VARCHAR(50) NOT NULL, -- create, read, update, delete, login, etc.
    previous_state JSONB,
    new_state JSONB,
    
    -- Context
    request_id VARCHAR(100),
    session_id UUID,
    
    -- Timestamp (with timezone for audit accuracy)
    occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Integrity (for tamper detection)
    hash VARCHAR(64),
    previous_hash VARCHAR(64)
);

-- System Events
CREATE TABLE system.events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID,
    
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) DEFAULT 'info',
    -- debug, info, warning, error, critical
    
    message TEXT NOT NULL,
    details JSONB,
    
    -- Source
    service VARCHAR(100),
    host VARCHAR(255),
    
    created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_audit_logs_tenant ON audit.logs(tenant_id);
CREATE INDEX idx_audit_logs_user ON audit.logs(user_id);
CREATE INDEX idx_audit_logs_entity ON audit.logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_occurred ON audit.logs(occurred_at);
CREATE INDEX idx_audit_logs_type ON audit.logs(event_type);
CREATE INDEX idx_system_events_tenant ON system.events(tenant_id);
CREATE INDEX idx_system_events_severity ON system.events(severity);
CREATE INDEX idx_system_events_created ON system.events(created_at);
```

---

## 3. Views & Materialized Views

### 3.1 Key Views

```sql
-- Occupancy View
CREATE VIEW booking.v_occupancy AS
SELECT 
    tenant_id,
    property_id,
    date,
    total_units,
    booked_units,
    ROUND((booked_units::numeric / NULLIF(total_units, 0)) * 100, 2) as occupancy_rate
FROM booking.availability
WHERE date >= CURRENT_DATE;

-- Guest Summary View
CREATE VIEW guest.v_guest_summary AS
SELECT 
    g.id,
    g.tenant_id,
    g.first_name,
    g.last_name,
    g.email,
    g.guest_type,
    g.total_stays,
    g.total_nights,
    g.total_revenue,
    g.last_stay_date,
    CASE 
        WHEN g.last_stay_date >= CURRENT_DATE - INTERVAL '1 year' THEN 'active'
        WHEN g.last_stay_date >= CURRENT_DATE - INTERVAL '2 years' THEN 'inactive'
        ELSE 'dormant'
    END as engagement_status
FROM guest.profiles g
WHERE g.deleted_at IS NULL;

-- Revenue Summary View
CREATE VIEW financial.v_revenue_summary AS
SELECT 
    tenant_id,
    property_id,
    DATE_TRUNC('month', issue_date) as month,
    COUNT(*) as invoice_count,
    SUM(total) as total_revenue,
    SUM(amount_paid) as total_collected,
    SUM(balance_due) as total_outstanding
FROM financial.invoices
WHERE status NOT IN ('draft', 'cancelled')
GROUP BY tenant_id, property_id, DATE_TRUNC('month', issue_date);
```

### 3.2 Materialized Views (for performance)

```sql
-- Daily Availability Summary (refreshed every 15 minutes)
CREATE MATERIALIZED VIEW booking.mv_daily_availability AS
SELECT 
    tenant_id,
    property_id,
    unit_type_id,
    date,
    total_units,
    available_units,
    rate
FROM booking.availability
WHERE date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '1 year'
ORDER BY date;

CREATE INDEX idx_mv_daily_availability_lookup ON booking.mv_daily_availability(property_id, unit_type_id, date);

-- Guest Statistics (refreshed daily)
CREATE MATERIALIZED VIEW guest.mv_guest_statistics AS
SELECT 
    tenant_id,
    guest_type,
    COUNT(*) as guest_count,
    AVG(total_stays) as avg_stays,
    AVG(total_nights) as avg_nights,
    AVG(total_revenue) as avg_revenue
FROM guest.profiles
WHERE deleted_at IS NULL
GROUP BY tenant_id, guest_type;

-- Refresh command: REFRESH MATERIALIZED VIEW CONCURRENTLY guest.mv_guest_statistics;
```

---

## 4. Indexes Summary

### 4.1 Performance-Critical Indexes

| Table | Index | Purpose |
|-------|-------|---------|
| `booking.reservations` | `(property_id, check_in, check_out)` | Availability queries |
| `booking.reservations` | `(confirmation_number)` | Lookup by confirmation # |
| `booking.availability` | `(property_id, unit_type_id, date)` | Daily availability |
| `property.units` | `(property_id, status)` | Unit status filtering |
| `guest.profiles` | `(tenant_id, email)` | Guest lookup |
| `financial.invoices` | `(reservation_id, status)` | Invoice retrieval |
| `audit.logs` | `(occurred_at, tenant_id)` | Audit queries |

### 4.2 Full-Text Search Indexes

```sql
-- Guest search
CREATE INDEX idx_guests_search ON guest.profiles 
USING gin(to_tsvector('english', coalesce(first_name, '') || ' ' || coalesce(last_name, '') || ' ' || coalesce(email, '')));

-- Property search
CREATE INDEX idx_properties_search ON property.properties 
USING gin(to_tsvector('english', coalesce(name, '') || ' ' || coalesce(description, '')));
```

---

## 5. Data Retention & Archival

### 5.1 Retention Policies

| Data Type | Retention Period | Action |
|-----------|-----------------|--------|
| Audit logs | 7 years | Archive to S3 after 1 year |
| Reservation history | 7 years | Archive to cold storage |
| Guest documents | 2 years after last stay | Secure delete |
| Session data | 30 days | Auto-delete |
| System events | 90 days | Archive to S3 |
| Password reset tokens | 24 hours | Auto-delete |

### 5.2 Archival Strategy

```sql
-- Monthly archival job
CREATE OR REPLACE FUNCTION archive_old_data()
RETURNS void AS $$
BEGIN
    -- Move old audit logs to archive table
    INSERT INTO audit.logs_archive
    SELECT * FROM audit.logs
    WHERE occurred_at < NOW() - INTERVAL '1 year'
    AND occurred_at >= NOW() - INTERVAL '7 years';
    
    DELETE FROM audit.logs
    WHERE occurred_at < NOW() - INTERVAL '1 year';
    
    -- Similar for other tables...
END;
$$ LANGUAGE plpgsql;
```

---

## Appendix: Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         ENTITY RELATIONSHIP DIAGRAM                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────┐       ┌──────────┐       ┌──────────┐       ┌──────────┐     │
│  │  Tenant  │──────►│ Property │──────►│ Building │──────►│  Floor   │     │
│  └──────────┘       └────┬─────┘       └──────────┘       └────┬─────┘     │
│                          │                                      │           │
│                          │       ┌──────────┐                   │           │
│                          └──────►│  Unit    │◄──────────────────┘           │
│                                  └────┬─────┘                               │
│                                       │                                      │
│  ┌──────────┐       ┌──────────┐      │      ┌──────────┐       ┌──────────┐│
│  │  Guest   │◄──────│Reservation◄─────┘      │ RatePlan │◄──────│Seasonal  ││
│  │  Profile │       └────┬─────┘             └──────────┘       │  Rate    ││
│  └────┬─────┘            │                                      └──────────┘│
│       │                  │       ┌──────────┐                               │
│       │                  └──────►│ Invoice  │                               │
│       │                          └────┬─────┘                               │
│       │                               │                                      │
│       │                  ┌──────────┐ │ ┌──────────┐       ┌──────────┐     │
│       └─────────────────►│  Payment │◄─┘ │  Tax     │       │  Deposit │     │
│                          └──────────┘   └──────────┘       └──────────┘     │
│                                                                              │
│  ┌──────────┐       ┌──────────┐       ┌──────────┐                         │
│  │  User    │◄──────│  Role    │       │Housekeep-│                         │
│  └────┬─────┘       └──────────┘       │  ingTask │                         │
│       │                                 └────┬─────┘                         │
│       │                                      │                               │
│       │                  ┌──────────┐       │      ┌──────────┐             │
│       └─────────────────►│Maintenance◄──────┘      │ Inventory│             │
│                          │  Ticket  │              └──────────┘             │
│                          └──────────┘                                        │
│                                                                              │
│  ┌──────────┐       ┌──────────┐                                             │
│  │Audit Log │       │  Company │                                             │
│  └──────────┘       └──────────┘                                             │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: Data Architecture Team*
