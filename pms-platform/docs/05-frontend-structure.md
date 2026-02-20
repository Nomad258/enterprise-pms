# Property Management System - Frontend Architecture

## Executive Summary

This document defines the frontend architecture for the Property Management System, including component hierarchy, routing, state management, and UI/UX patterns.

---

## 1. Frontend Architecture Overview

### 1.1 Technology Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Framework** | React | 18.x | UI library |
| **Meta-Framework** | Next.js | 14.x | SSR, routing, API routes |
| **Language** | TypeScript | 5.x | Type safety |
| **Styling** | Tailwind CSS | 3.x | Utility-first CSS |
| **Components** | shadcn/ui | Latest | Accessible UI components |
| **State** | Zustand | 4.x | Global state |
| **Query** | TanStack Query | 5.x | Server state |
| **Forms** | React Hook Form | 7.x | Form management |
| **Validation** | Zod | 3.x | Schema validation |
| **Charts** | Recharts | 2.x | Data visualization |
| **Calendar** | FullCalendar | 6.x | Booking calendar |
| **Maps** | React-Leaflet | 4.x | Property maps |
| **Tables** | TanStack Table | 8.x | Data tables |
| **Drag/Drop** | @dnd-kit | Latest | Drag and drop |
| **Date** | date-fns | 2.x | Date utilities |
| **i18n** | react-i18next | 13.x | Internationalization |

### 1.2 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND ARCHITECTURE                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                         PRESENTATION LAYER                               ││
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    ││
│  │  │   Pages     │  │  Layouts    │  │ Components  │  │   Modals    │    ││
│  │  │  (Next.js)  │  │             │  │ (shadcn/ui) │  │             │    ││
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘    ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                      │                                       │
│                                      ▼                                       │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                          STATE LAYER                                     ││
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         ││
│  │  │   Zustand       │  │  TanStack Query │  │  React Context  │         ││
│  │  │  (Client State) │  │  (Server State) │  │  (Theme/Auth)   │         ││
│  │  │                 │  │                 │  │                 │         ││
│  │  │ • UI State      │  │ • API Cache     │  │ • Theme         │         ││
│  │  │ • Form State    │  │ • Optimistic    │  │ • Auth Context  │         ││
│  │  │ • Sidebar       │  │ • Background    │  │ • Tenant        │         ││
│  │  │ • Filters       │  │   Refetch       │  │                 │         ││
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                      │                                       │
│                                      ▼                                       │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                          API LAYER                                       ││
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         ││
│  │  │   REST Client   │  │  GraphQL Client │  │  WebSocket      │         ││
│  │  │   (Axios)       │  │  (Apollo/URQL)  │  │  (Socket.io)    │         ││
│  │  │                 │  │                 │  │                 │         ││
│  │  │ • Interceptors  │  │ • Queries       │  │ • Real-time     │         ││
│  │  │ • Error Handling│  │ • Mutations     │  │   Updates       │         ││
│  │  │ • Retry Logic   │  │ • Subscriptions │  │ • Notifications │         ││
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                      │                                       │
│                                      ▼                                       │
│  ┌─────────────────────────────────────────────────────────────────────────┐│
│  │                      INFRASTRUCTURE LAYER                                ││
│  │  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         ││
│  │  │   Auth Guard    │  │  Error Boundary │  │  Feature Flags  │         ││
│  │  │   RBAC Check    │  │  Error Reporting│  │  A/B Testing    │         ││
│  │  └─────────────────┘  └─────────────────┘  └─────────────────┘         ││
│  └─────────────────────────────────────────────────────────────────────────┘│
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Directory Structure

```
frontend/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth route group
│   │   ├── login/
│   │   ├── forgot-password/
│   │   ├── reset-password/
│   │   └── mfa/
│   ├── (dashboard)/              # Dashboard route group
│   │   ├── layout.tsx            # Dashboard layout with sidebar
│   │   ├── page.tsx              # Dashboard home
│   │   ├── properties/
│   │   │   ├── page.tsx          # Property list
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx      # Property detail
│   │   │   │   ├── units/
│   │   │   │   ├── settings/
│   │   │   │   └── reports/
│   │   │   └── new/
│   │   ├── bookings/
│   │   │   ├── page.tsx          # Booking list
│   │   │   ├── calendar/
│   │   │   ├── [id]/
│   │   │   └── new/
│   │   ├── guests/
│   │   │   ├── page.tsx          # Guest list
│   │   │   ├── [id]/
│   │   │   └── new/
│   │   ├── operations/
│   │   │   ├── housekeeping/
│   │   │   ├── maintenance/
│   │   │   └── tasks/
│   │   ├── financial/
│   │   │   ├── invoices/
│   │   │   ├── payments/
│   │   │   └── reports/
│   │   ├── analytics/
│   │   │   ├── occupancy/
│   │   │   ├── revenue/
│   │   │   └── custom/
│   │   └── settings/
│   │       ├── users/
│   │       ├── roles/
│   │       ├── integrations/
│   │       └── general/
│   ├── api/                      # API routes (if needed)
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Landing page
│   └── globals.css               # Global styles
│
├── components/
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── table.tsx
│   │   └── ...
│   │
│   ├── layout/                   # Layout components
│   │   ├── sidebar.tsx           # Main navigation sidebar
│   │   ├── header.tsx            # Top header bar
│   │   ├── breadcrumb.tsx        # Breadcrumb navigation
│   │   ├── property-switcher.tsx # Property selector
│   │   ├── user-nav.tsx          # User menu
│   │   ├── notifications.tsx     # Notification bell
│   │   ├── search.tsx            # Global search
│   │   └── theme-toggle.tsx      # Dark/light mode
│   │
│   ├── dashboard/                # Dashboard widgets
│   │   ├── stats-cards.tsx
│   │   ├── occupancy-chart.tsx
│   │   ├── revenue-chart.tsx
│   │   ├── recent-bookings.tsx
│   │   ├── upcoming-checkins.tsx
│   │   ├── alerts-widget.tsx
│   │   └── quick-actions.tsx
│   │
│   ├── bookings/                 # Booking components
│   │   ├── booking-list.tsx
│   │   ├── booking-card.tsx
│   │   ├── booking-form.tsx
│   │   ├── booking-calendar.tsx
│   │   ├── booking-filters.tsx
│   │   ├── guest-search.tsx
│   │   ├── room-selector.tsx
│   │   ├── rate-display.tsx
│   │   └── checkout-modal.tsx
│   │
│   ├── properties/               # Property components
│   │   ├── property-list.tsx
│   │   ├── property-card.tsx
│   │   ├── property-form.tsx
│   │   ├── unit-list.tsx
│   │   ├── unit-card.tsx
│   │   ├── unit-status-badge.tsx
│   │   ├── floor-plan.tsx
│   │   └── amenity-selector.tsx
│   │
│   ├── guests/                   # Guest components
│   │   ├── guest-list.tsx
│   │   ├── guest-card.tsx
│   │   ├── guest-form.tsx
│   │   ├── guest-profile.tsx
│   │   ├── stay-history.tsx
│   │   ├── document-upload.tsx
│   │   └── preference-editor.tsx
│   │
│   ├── operations/               # Operations components
│   │   ├── task-board.tsx
│   │   ├── task-card.tsx
│   │   ├── housekeeping-grid.tsx
│   │   ├── maintenance-list.tsx
│   │   ├── ticket-form.tsx
│   │   └── staff-schedule.tsx
│   │
│   ├── financial/                # Financial components
│   │   ├── invoice-list.tsx
│   │   ├── invoice-form.tsx
│   │   ├── payment-form.tsx
│   │   ├── refund-modal.tsx
│   │   └── report-builder.tsx
│   │
│   ├── calendar/                 # Calendar components
│   │   ├── availability-calendar.tsx
│   │   ├── reservation-calendar.tsx
│   │   ├── date-range-picker.tsx
│   │   └── rate-calendar.tsx
│   │
│   ├── charts/                   # Chart components
│   │   ├── line-chart.tsx
│   │   ├── bar-chart.tsx
│   │   ├── pie-chart.tsx
│   │   ├── area-chart.tsx
│   │   └── kpi-card.tsx
│   │
│   ├── forms/                    # Form components
│   │   ├── address-input.tsx
│   │   ├── phone-input.tsx
│   │   ├── currency-input.tsx
│   │   ├── date-input.tsx
│   │   └── file-upload.tsx
│   │
│   └── common/                   # Shared components
│       ├── data-table/           # Reusable data table
│       ├── filters/              # Filter components
│       ├── empty-state.tsx
│       ├── error-state.tsx
│       ├── loading-state.tsx
│       ├── pagination.tsx
│       ├── confirm-dialog.tsx
│       ├── tooltip-wrapper.tsx
│       └── permission-gate.tsx
│
├── hooks/                        # Custom React hooks
│   ├── use-auth.ts
│   ├── use-user.ts
│   ├── use-tenant.ts
│   ├── use-property.ts
│   ├── use-permissions.ts
│   ├── use-bookings.ts
│   ├── use-guests.ts
│   ├── use-units.ts
│   ├── use-availability.ts
│   ├── use-notifications.ts
│   ├── use-local-storage.ts
│   ├── use-media-query.ts
│   ├── use-debounce.ts
│   └── use-websocket.ts
│
├── lib/                          # Utility libraries
│   ├── api/                      # API clients
│   │   ├── client.ts             # Axios instance
│   │   ├── auth.ts               # Auth API
│   │   ├── properties.ts         # Property API
│   │   ├── bookings.ts           # Booking API
│   │   ├── guests.ts             # Guest API
│   │   ├── financial.ts          # Financial API
│   │   ├── operations.ts         # Operations API
│   │   └── reports.ts            # Reports API
│   │
│   ├── graphql/                  # GraphQL
│   │   ├── client.ts
│   │   ├── queries/
│   │   ├── mutations/
│   │   └── fragments/
│   │
│   ├── utils/                    # Utilities
│   │   ├── cn.ts                 # Class name utility
│   │   ├── format.ts             # Formatting (dates, currency)
│   │   ├── validate.ts           # Validation helpers
│   │   ├── permissions.ts        # Permission checks
│   │   ├── constants.ts          # Constants
│   │   └── helpers.ts            # Misc helpers
│   │
│   └── validations/              # Zod schemas
│       ├── auth.ts
│       ├── property.ts
│       ├── booking.ts
│       ├── guest.ts
│       └── common.ts
│
├── stores/                       # Zustand stores
│   ├── auth-store.ts
│   ├── ui-store.ts
│   ├── booking-store.ts
│   ├── filter-store.ts
│   └── notification-store.ts
│
├── types/                        # TypeScript types
│   ├── auth.ts
│   ├── user.ts
│   ├── tenant.ts
│   ├── property.ts
│   ├── unit.ts
│   ├── booking.ts
│   ├── guest.ts
│   ├── financial.ts
│   ├── operations.ts
│   ├── api.ts
│   └── common.ts
│
├── styles/                       # Additional styles
│   └── calendar.css              # Calendar overrides
│
├── public/                       # Static assets
│   ├── images/
│   ├── icons/
│   └── locales/                  # Translation files
│
├── middleware.ts                 # Next.js middleware
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 3. Routing Structure

### 3.1 Route Groups

```typescript
// Route configuration with access control
interface RouteConfig {
  path: string;
  component: React.ComponentType;
  layout: 'auth' | 'dashboard' | 'public';
  permissions?: string[];
  roles?: string[];
  requireAuth: boolean;
}

const routes: RouteConfig[] = [
  // Auth routes (no authentication required)
  { path: '/login', component: LoginPage, layout: 'auth', requireAuth: false },
  { path: '/forgot-password', component: ForgotPasswordPage, layout: 'auth', requireAuth: false },
  { path: '/reset-password', component: ResetPasswordPage, layout: 'auth', requireAuth: false },
  { path: '/mfa', component: MFAPage, layout: 'auth', requireAuth: false },
  
  // Dashboard routes (authentication required)
  { path: '/', component: DashboardPage, layout: 'dashboard', requireAuth: true },
  
  // Properties
  { path: '/properties', component: PropertiesPage, layout: 'dashboard', requireAuth: true, permissions: ['property:read'] },
  { path: '/properties/new', component: NewPropertyPage, layout: 'dashboard', requireAuth: true, permissions: ['property:create'] },
  { path: '/properties/:id', component: PropertyDetailPage, layout: 'dashboard', requireAuth: true, permissions: ['property:read'] },
  { path: '/properties/:id/edit', component: EditPropertyPage, layout: 'dashboard', requireAuth: true, permissions: ['property:update'] },
  { path: '/properties/:id/units', component: UnitsPage, layout: 'dashboard', requireAuth: true, permissions: ['unit:read'] },
  
  // Bookings
  { path: '/bookings', component: BookingsPage, layout: 'dashboard', requireAuth: true, permissions: ['booking:read'] },
  { path: '/bookings/calendar', component: BookingCalendarPage, layout: 'dashboard', requireAuth: true, permissions: ['booking:read'] },
  { path: '/bookings/new', component: NewBookingPage, layout: 'dashboard', requireAuth: true, permissions: ['booking:create'] },
  { path: '/bookings/:id', component: BookingDetailPage, layout: 'dashboard', requireAuth: true, permissions: ['booking:read'] },
  
  // Guests
  { path: '/guests', component: GuestsPage, layout: 'dashboard', requireAuth: true, permissions: ['guest:read'] },
  { path: '/guests/:id', component: GuestDetailPage, layout: 'dashboard', requireAuth: true, permissions: ['guest:read'] },
  
  // Operations
  { path: '/operations/housekeeping', component: HousekeepingPage, layout: 'dashboard', requireAuth: true, permissions: ['task:read'] },
  { path: '/operations/maintenance', component: MaintenancePage, layout: 'dashboard', requireAuth: true, permissions: ['ticket:read'] },
  
  // Financial
  { path: '/financial/invoices', component: InvoicesPage, layout: 'dashboard', requireAuth: true, permissions: ['invoice:read'] },
  { path: '/financial/reports', component: FinancialReportsPage, layout: 'dashboard', requireAuth: true, permissions: ['report:read'] },
  
  // Settings
  { path: '/settings/users', component: UsersPage, layout: 'dashboard', requireAuth: true, permissions: ['user:read'] },
  { path: '/settings/roles', component: RolesPage, layout: 'dashboard', requireAuth: true, permissions: ['role:manage'] },
];
```

### 3.2 Navigation Structure

```typescript
// Sidebar navigation items
interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  permissions?: string[];
  badge?: string | number;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/',
    icon: LayoutDashboard,
  },
  {
    title: 'Properties',
    href: '/properties',
    icon: Building2,
    permissions: ['property:read'],
    children: [
      { title: 'All Properties', href: '/properties', icon: List },
      { title: 'Add Property', href: '/properties/new', icon: Plus, permissions: ['property:create'] },
    ],
  },
  {
    title: 'Bookings',
    href: '/bookings',
    icon: Calendar,
    permissions: ['booking:read'],
    children: [
      { title: 'List View', href: '/bookings', icon: List },
      { title: 'Calendar', href: '/bookings/calendar', icon: CalendarDays },
      { title: 'New Booking', href: '/bookings/new', icon: Plus, permissions: ['booking:create'] },
    ],
  },
  {
    title: 'Guests',
    href: '/guests',
    icon: Users,
    permissions: ['guest:read'],
  },
  {
    title: 'Operations',
    href: '/operations',
    icon: Wrench,
    children: [
      { title: 'Housekeeping', href: '/operations/housekeeping', icon: Sparkles, permissions: ['task:read'] },
      { title: 'Maintenance', href: '/operations/maintenance', icon: Hammer, permissions: ['ticket:read'] },
    ],
  },
  {
    title: 'Financial',
    href: '/financial',
    icon: DollarSign,
    permissions: ['invoice:read'],
    children: [
      { title: 'Invoices', href: '/financial/invoices', icon: FileText },
      { title: 'Payments', href: '/financial/payments', icon: CreditCard, permissions: ['payment:read'] },
      { title: 'Reports', href: '/financial/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Analytics',
    href: '/analytics',
    icon: BarChart2,
    permissions: ['analytics:read'],
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
    children: [
      { title: 'Users', href: '/settings/users', icon: Users, permissions: ['user:read'] },
      { title: 'Roles', href: '/settings/roles', icon: Shield, permissions: ['role:manage'] },
      { title: 'Integrations', href: '/settings/integrations', icon: Plug, permissions: ['integration:manage'] },
      { title: 'General', href: '/settings/general', icon: Cog },
    ],
  },
];
```

---

## 4. Component Architecture

### 4.1 Component Hierarchy

```
App
├── AuthProvider
│   └── TenantProvider
│       └── PropertyProvider
│           └── NotificationProvider
│               └── Layout
│                   ├── Header
│                   │   ├── Search
│                   │   ├── PropertySwitcher
│                   │   ├── Notifications
│                   │   └── UserNav
│                   ├── Sidebar
│                   │   └── Navigation
│                   └── Main Content
│                       └── Page Components
│                           ├── Dashboard
│                           │   ├── StatsCards
│                           │   ├── OccupancyChart
│                           │   ├── RevenueChart
│                           │   ├── RecentBookings
│                           │   └── QuickActions
│                           ├── Properties
│                           │   ├── PropertyList
│                           │   │   ├── Filters
│                           │   │   ├── DataTable
│                           │   │   └── Pagination
│                           │   └── PropertyForm
│                           ├── Bookings
│                           │   ├── BookingCalendar
│                           │   ├── BookingList
│                           │   └── BookingForm
│                           └── ...
```

### 4.2 Component Patterns

#### Compound Components

```tsx
// Card compound component pattern
<Card>
  <Card.Header>
    <Card.Title>Property Details</Card.Title>
    <Card.Description>Manage your property information</Card.Description>
  </Card.Header>
  <Card.Content>
    <PropertyForm />
  </Card.Content>
  <Card.Footer>
    <Button>Save</Button>
  </Card.Footer>
</Card>
```

#### Render Props

```tsx
// Data fetching with render props
<DataTable
  columns={bookingColumns}
  query={useBookings}
  filters={<BookingFilters />}
  emptyState={<EmptyBookings />}
  onRowClick={(booking) => router.push(`/bookings/${booking.id}`)}
/>
```

#### Higher-Order Components

```tsx
// Permission gate HOC
const withPermission = (
  Component: React.ComponentType,
  requiredPermission: string
) => {
  return function PermissionWrapper(props: any) {
    const { hasPermission } = usePermissions();
    
    if (!hasPermission(requiredPermission)) {
      return <AccessDenied />;
    }
    
    return <Component {...props} />;
  };
};

// Usage
const DeleteBookingButton = withPermission(Button, 'booking:delete');
```

---

## 5. State Management

### 5.1 State Categories

| Category | Store | Persistence | Example |
|----------|-------|-------------|---------|
| **Server State** | TanStack Query | Cache | Bookings, guests, properties |
| **Global UI** | Zustand | localStorage | Sidebar state, theme, filters |
| **Feature State** | Zustand | - | Booking form state, wizard steps |
| **Auth State** | Zustand | localStorage | User, tokens, permissions |
| **Form State** | React Hook Form | - | Form inputs, validation |

### 5.2 Store Definitions

```typescript
// Auth Store
interface AuthState {
  user: User | null;
  tenant: Tenant | null;
  currentProperty: Property | null;
  permissions: string[];
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  setProperty: (property: Property) => void;
  hasPermission: (permission: string) => boolean;
}

const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tenant: null,
      currentProperty: null,
      permissions: [],
      isAuthenticated: false,
      isLoading: false,
      
      login: async (credentials) => {
        set({ isLoading: true });
        const response = await api.auth.login(credentials);
        set({
          user: response.user,
          tenant: response.tenant,
          permissions: response.permissions,
          isAuthenticated: true,
          isLoading: false,
        });
      },
      
      logout: () => {
        api.auth.logout();
        set({
          user: null,
          tenant: null,
          currentProperty: null,
          permissions: [],
          isAuthenticated: false,
        });
      },
      
      setProperty: (property) => set({ currentProperty: property }),
      
      hasPermission: (permission) => {
        return get().permissions.includes(permission);
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        tenant: state.tenant,
        currentProperty: state.currentProperty,
        permissions: state.permissions,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// UI Store
interface UIState {
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  notifications: Notification[];
  
  toggleSidebar: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  addNotification: (notification: Notification) => void;
  removeNotification: (id: string) => void;
}

const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarOpen: true,
      theme: 'system',
      notifications: [],
      
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setTheme: (theme) => set({ theme }),
      addNotification: (notification) =>
        set((state) => ({
          notifications: [...state.notifications, notification],
        })),
      removeNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((n) => n.id !== id),
        })),
    }),
    {
      name: 'ui-storage',
      partialize: (state) => ({ sidebarOpen: state.sidebarOpen, theme: state.theme }),
    }
  )
);
```

### 5.3 TanStack Query Configuration

```typescript
// Query client configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000,   // 10 minutes
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});

// Query hooks
export function useBookings(filters: BookingFilters) {
  return useQuery({
    queryKey: ['bookings', filters],
    queryFn: () => api.bookings.list(filters),
    placeholderData: keepPreviousData,
  });
}

export function useCreateBooking() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.bookings.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['availability'] });
    },
  });
}
```

---

## 6. UI/UX Patterns

### 6.1 Design System

```typescript
// Color tokens (Tailwind config)
const colors = {
  // Brand
  primary: {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
  },
  
  // Status
  status: {
    vacant: '#22c55e',      // Green
    occupied: '#ef4444',    // Red
    dirty: '#f59e0b',       // Amber
    cleaning: '#3b82f6',    // Blue
    maintenance: '#6b7280', // Gray
  },
  
  // Priority
  priority: {
    low: '#22c55e',
    medium: '#f59e0b',
    high: '#ef4444',
    urgent: '#dc2626',
  },
};

// Spacing scale
const spacing = {
  xs: '0.25rem',   // 4px
  sm: '0.5rem',    // 8px
  md: '1rem',      // 16px
  lg: '1.5rem',    // 24px
  xl: '2rem',      // 32px
  '2xl': '3rem',   // 48px
  '3xl': '4rem',   // 64px
};

// Typography
const typography = {
  fontFamily: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace'],
  },
  fontSize: {
    xs: ['0.75rem', { lineHeight: '1rem' }],
    sm: ['0.875rem', { lineHeight: '1.25rem' }],
    base: ['1rem', { lineHeight: '1.5rem' }],
    lg: ['1.125rem', { lineHeight: '1.75rem' }],
    xl: ['1.25rem', { lineHeight: '1.75rem' }],
    '2xl': ['1.5rem', { lineHeight: '2rem' }],
    '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
  };
};
```

### 6.2 Common Patterns

#### Data Table

```tsx
interface DataTableProps<T> {
  data: T[];
  columns: ColumnDef<T>[];
  isLoading?: boolean;
  pagination?: PaginationState;
  sorting?: SortingState;
  filtering?: ColumnFiltersState;
  onRowClick?: (row: T) => void;
  actions?: (row: T) => React.ReactNode;
}

function DataTable<T>({
  data,
  columns,
  isLoading,
  pagination,
  sorting,
  filtering,
  onRowClick,
  actions,
}: DataTableProps<T>) {
  const table = useReactTable({
    data,
    columns,
    state: {
      pagination,
      sorting,
      columnFilters: filtering,
    },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                </TableHead>
              ))}
              {actions && <TableHead>Actions</TableHead>}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            <TableRow>
              <TableCell colSpan={columns.length + (actions ? 1 : 0)}>
                <Skeleton className="h-8 w-full" />
              </TableCell>
            </TableRow>
          ) : table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={() => onRowClick?.(row.original)}
                className={cn(onRowClick && 'cursor-pointer')}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
                {actions && <TableCell>{actions(row.original)}</TableCell>}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length + (actions ? 1 : 0)} className="text-center">
                No results found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
```

#### Form Pattern

```tsx
interface BookingFormProps {
  initialData?: Booking;
  onSubmit: (data: BookingFormData) => void;
  onCancel: () => void;
}

function BookingForm({ initialData, onSubmit, onCancel }: BookingFormProps) {
  const form = useForm<BookingFormData>({
    resolver: zodResolver(bookingSchema),
    defaultValues: initialData || {
      checkIn: new Date(),
      checkOut: addDays(new Date(), 1),
      adults: 1,
      children: 0,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="checkIn"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Check-in Date</FormLabel>
                <FormControl>
                  <DatePicker {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="checkOut"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Check-out Date</FormLabel>
                <FormControl>
                  <DatePicker {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {initialData ? 'Update' : 'Create'} Booking
          </Button>
        </div>
      </form>
    </Form>
  );
}
```

---

## 7. Performance Optimization

### 7.1 Code Splitting

```typescript
// Route-based code splitting
const PropertiesPage = lazy(() => import('./pages/properties'));
const BookingsPage = lazy(() => import('./pages/bookings'));
const AnalyticsPage = lazy(() => import('./pages/analytics'));

// Component-based code splitting
const HeavyChart = lazy(() => import('./components/charts/heavy-chart'));

// Preload on hover
function preloadProperties() {
  const PropertiesPage = import('./pages/properties');
}

<Link href="/properties" onMouseEnter={preloadProperties}>
  Properties
</Link>
```

### 7.2 Image Optimization

```tsx
import Image from 'next/image';

// Optimized image
<Image
  src="/property-photo.jpg"
  alt="Property"
  width={800}
  height={600}
  priority={false}
  loading="lazy"
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>
```

### 7.3 Virtualization

```tsx
import { Virtualizer } from '@tanstack/react-virtual';

function VirtualizedBookingList({ bookings }: { bookings: Booking[] }) {
  const parentRef = useRef<HTMLDivElement>(null);
  
  const virtualizer = useVirtualizer({
    count: bookings.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 72, // Row height
  });

  return (
    <div ref={parentRef} className="h-[600px] overflow-auto">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative',
        }}
      >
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
            <BookingRow booking={bookings[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Appendix: Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl/Cmd + K` | Open command palette |
| `Ctrl/Cmd + /` | Open search |
| `Ctrl/Cmd + B` | Toggle sidebar |
| `Ctrl/Cmd + N` | New booking |
| `Ctrl/Cmd + Shift + N` | New guest |
| `Esc` | Close modal/drawer |
| `?` | Show keyboard shortcuts |

---

*Document Version: 1.0*  
*Last Updated: 2024-01-15*  
*Owner: Frontend Architecture Team*
