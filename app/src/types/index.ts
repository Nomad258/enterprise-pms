// Core types for PMS Platform

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  role: string;
  permissions: string[];
  tenantId: string;
  propertyAccess?: string[];
}

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  plan: 'starter' | 'standard' | 'professional' | 'enterprise';
  settings: Record<string, any>;
  defaultCurrency: string;
  timezone: string;
}

export interface Property {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  propertyType: 'hotel' | 'apartment' | 'residence' | 'mixed_use' | 'villa' | 'hostel';
  status: 'active' | 'inactive' | 'maintenance' | 'closed';
  address: Address;
  contact: ContactInfo;
  settings: PropertySettings;
  amenities: string[];
  stats?: PropertyStats;
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode?: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface ContactInfo {
  phone?: string;
  email?: string;
  website?: string;
}

export interface PropertySettings {
  checkInTime: string;
  checkOutTime: string;
  timezone: string;
  currency: string;
  language: string;
}

export interface PropertyStats {
  totalUnits: number;
  activeUnits: number;
  occupiedUnits: number;
  occupancyRate: number;
  adr: number;
  revpar: number;
}

export interface UnitType {
  id: string;
  propertyId: string;
  name: string;
  code?: string;
  description?: string;
  category: string;
  maxOccupancy: number;
  maxAdults: number;
  maxChildren?: number;
  sizeSqm?: number;
  bedConfiguration: BedConfig[];
  amenities: string[];
  images: string[];
  defaultRate?: number;
  isActive: boolean;
}

export interface BedConfig {
  type: 'king' | 'queen' | 'double' | 'twin' | 'single' | 'sofa';
  count: number;
}

export interface Unit {
  id: string;
  propertyId: string;
  buildingId?: string;
  floorId?: string;
  unitTypeId: string;
  unitNumber: string;
  name?: string;
  floor?: number;
  status: 'vacant' | 'occupied' | 'dirty' | 'cleaning' | 'maintenance' | 'out_of_order';
  housekeepingStatus: 'clean' | 'dirty' | 'inspected' | 'cleaning_in_progress';
  maxOccupancy: number;
  amenities: string[];
  lastCleanedAt?: string;
  maintenanceUntil?: string;
  maintenanceReason?: string;
}

export interface Guest {
  id: string;
  tenantId: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  address?: Address;
  dateOfBirth?: string;
  nationality?: string;
  gender?: string;
  documentType?: string;
  documentNumber?: string;
  guestType: 'regular' | 'vip' | 'repeat' | 'corporate' | 'blacklisted';
  isVip: boolean;
  isBlacklisted: boolean;
  totalStays: number;
  totalNights: number;
  totalRevenue: number;
  lastStayDate?: string;
  preferences?: Record<string, any>;
  companyId?: string;
  companyName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  tenantId: string;
  propertyId: string;
  confirmationNumber: string;
  status: 'tentative' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled' | 'no_show';
  primaryGuestId: string;
  primaryGuest?: Guest;
  checkIn: string;
  checkOut: string;
  nights: number;
  units: BookingUnit[];
  adultCount: number;
  childCount: number;
  infantCount: number;
  source: string;
  pricing: BookingPricing;
  specialRequests?: string;
  internalNotes?: string;
  actualCheckIn?: string;
  actualCheckOut?: string;
  bookedAt: string;
  cancelledAt?: string;
  cancellationReason?: string;
}

export interface BookingUnit {
  id: string;
  unitId?: string;
  unitTypeId: string;
  unitNumber?: string;
  checkIn: string;
  checkOut: string;
  ratePerNight: number;
  subtotal: number;
  guestId?: string;
  guestName?: string;
}

export interface BookingPricing {
  subtotal: number;
  taxesTotal: number;
  feesTotal: number;
  discountsTotal: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  currency: string;
}

export interface Invoice {
  id: string;
  tenantId: string;
  propertyId: string;
  invoiceNumber: string;
  reservationId?: string;
  guestId?: string;
  guestName?: string;
  status: 'draft' | 'sent' | 'partial' | 'paid' | 'overdue' | 'cancelled' | 'refunded';
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxTotal: number;
  discountTotal: number;
  total: number;
  amountPaid: number;
  balanceDue: number;
  currency: string;
  items: InvoiceItem[];
}

export interface InvoiceItem {
  id: string;
  description: string;
  itemType: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
}

export interface Availability {
  propertyId: string;
  unitTypeId: string;
  date: string;
  totalUnits: number;
  availableUnits: number;
  bookedUnits: number;
  blockedUnits: number;
  rate: number;
  closedToArrival: boolean;
  closedToDeparture: boolean;
  minStay?: number;
  maxStay?: number;
}

export interface MaintenanceTicket {
  id: string;
  tenantId: string;
  propertyId: string;
  ticketNumber: string;
  unitId?: string;
  unitNumber?: string;
  category: 'plumbing' | 'electrical' | 'hvac' | 'appliance' | 'structural' | 'cosmetic' | 'other';
  priority: 'low' | 'medium' | 'high' | 'emergency';
  title: string;
  description: string;
  status: 'open' | 'assigned' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled';
  reportedBy?: string;
  reportedAt: string;
  assignedTo?: string;
  completedAt?: string;
  estimatedCost?: number;
  actualCost?: number;
}

export interface HousekeepingTask {
  id: string;
  tenantId: string;
  propertyId: string;
  unitId: string;
  unitNumber: string;
  taskType: 'cleaning' | 'inspection' | 'deep_clean' | 'maintenance_prep';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  assignedTo?: string;
  scheduledDate: string;
  startedAt?: string;
  completedAt?: string;
  notes?: string;
}

export interface DashboardStats {
  occupancy: {
    rate: number;
    change: number;
  };
  adr: {
    value: number;
    change: number;
  };
  revpar: {
    value: number;
    change: number;
  };
  revenue: {
    value: number;
    change: number;
  };
  arrivals: number;
  departures: number;
  inHouse: number;
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface NavItem {
  title: string;
  href: string;
  icon: string;
  permissions?: string[];
  badge?: number;
  children?: NavItem[];
}

// ============ Rate Management ============

export interface RatePlan {
  id: string;
  propertyId: string;
  name: string;
  code: string;
  description?: string;
  type: 'standard' | 'promotional' | 'corporate' | 'package' | 'last_minute';
  status: 'active' | 'inactive' | 'archived';
  baseRate: number;
  currency: string;
  roomTypes: string[];
  inclusions: string[];
  restrictions: RateRestriction;
  validFrom: string;
  validTo: string;
  createdAt: string;
}

export interface Season {
  id: string;
  propertyId: string;
  name: string;
  type: 'peak' | 'high' | 'mid' | 'low' | 'off_peak';
  startDate: string;
  endDate: string;
  rateMultiplier: number;
  color: string;
}

export interface RateRestriction {
  minStay?: number;
  maxStay?: number;
  closedToArrival?: boolean;
  closedToDeparture?: boolean;
  minAdvanceBooking?: number;
  maxAdvanceBooking?: number;
  minOccupancy?: number;
}

// ============ Payments ============

export interface PaymentTransaction {
  id: string;
  tenantId: string;
  propertyId: string;
  invoiceId?: string;
  bookingId?: string;
  guestName: string;
  type: 'payment' | 'refund' | 'deposit' | 'chargeback' | 'void';
  method: 'credit_card' | 'debit_card' | 'bank_transfer' | 'cash' | 'mobile_pay' | 'crypto';
  status: 'completed' | 'pending' | 'failed' | 'refunded' | 'cancelled';
  amount: number;
  currency: string;
  reference: string;
  cardLast4?: string;
  processedAt: string;
  notes?: string;
}

// ============ Night Audit ============

export interface NightAuditReport {
  id: string;
  propertyId: string;
  auditDate: string;
  status: 'in_progress' | 'completed' | 'failed';
  roomsSold: number;
  roomsAvailable: number;
  occupancyRate: number;
  roomRevenue: number;
  fbRevenue: number;
  otherRevenue: number;
  totalRevenue: number;
  taxCollected: number;
  adjustments: number;
  discrepancies: NightAuditDiscrepancy[];
  completedBy?: string;
  completedAt?: string;
}

export interface NightAuditDiscrepancy {
  type: 'rate_variance' | 'missing_charge' | 'unbalanced_folio' | 'no_show_unresolved';
  description: string;
  amount?: number;
  resolved: boolean;
  roomNumber?: string;
}

// ============ Channel Bookings ============

export interface ChannelBooking {
  id: string;
  channelName: 'expedia' | 'booking_com' | 'airbnb' | 'hotels_com' | 'agoda' | 'direct' | 'tripadvisor';
  channelConfirmation: string;
  internalConfirmation?: string;
  guestName: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalAmount: number;
  commission: number;
  netAmount: number;
  currency: string;
  status: 'new' | 'confirmed' | 'modified' | 'cancelled';
  receivedAt: string;
  syncedAt?: string;
}

// ============ Revenue & Analytics ============

export interface RevenueMetrics {
  period: string;
  occupancyRate: number;
  adr: number;
  revpar: number;
  trevpar: number;
  goppar: number;
  roomRevenue: number;
  fbRevenue: number;
  otherRevenue: number;
  totalRevenue: number;
  expenses: number;
  grossProfit: number;
}

export interface ARAgingEntry {
  guestId: string;
  guestName: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  totalAmount: number;
  amountPaid: number;
  balanceDue: number;
  aging: '0-30' | '31-60' | '61-90' | '90+';
  status: 'current' | 'overdue' | 'critical';
}

// ============ Guest Profile ============

export interface GuestStayHistory {
  bookingId: string;
  confirmationNumber: string;
  propertyName: string;
  roomType: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  totalSpent: number;
  status: 'completed' | 'cancelled' | 'no_show';
  rating?: number;
  feedback?: string;
}

// ============ Activity Feed ============

export interface ActivityEvent {
  id: string;
  type: 'check_in' | 'check_out' | 'booking' | 'payment' | 'maintenance' | 'housekeeping' | 'channel_sync' | 'rate_change';
  title: string;
  description: string;
  timestamp: string;
  user?: string;
  metadata?: Record<string, any>;
}
