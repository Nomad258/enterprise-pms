import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { OccupancyChart, RevenueChart } from "@/components/charts/occupancy-chart";
import { RecentBookings, UpcomingCheckins } from "@/components/dashboard/recent-bookings";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { ActivityFeed } from "@/components/dashboard/activity-feed";
import { AnalyticsStats } from "@/components/analytics/analytics-stats";
import { BookingPaceChart } from "@/components/charts/booking-pace-chart";
import { getMockRevenueMetrics, mockBookingPaceData } from "@/lib/mock-analytics-data";
import type { DashboardStats, Booking } from "@/types";

// Mock data for dashboard
const mockStats: DashboardStats = {
  occupancy: { rate: 78.5, change: 5.2 },
  adr: { value: 245, change: 3.8 },
  revpar: { value: 192.3, change: 9.1 },
  revenue: { value: 125000, change: 12.5 },
  arrivals: 24,
  departures: 18,
  inHouse: 142,
};

const mockOccupancyData = [
  { date: "2024-01-01", occupancy: 65, adr: 220 },
  { date: "2024-01-02", occupancy: 72, adr: 225 },
  { date: "2024-01-03", occupancy: 78, adr: 230 },
  { date: "2024-01-04", occupancy: 82, adr: 235 },
  { date: "2024-01-05", occupancy: 85, adr: 240 },
  { date: "2024-01-06", occupancy: 88, adr: 250 },
  { date: "2024-01-07", occupancy: 90, adr: 260 },
  { date: "2024-01-08", occupancy: 85, adr: 255 },
  { date: "2024-01-09", occupancy: 80, adr: 250 },
  { date: "2024-01-10", occupancy: 75, adr: 245 },
  { date: "2024-01-11", occupancy: 78, adr: 240 },
  { date: "2024-01-12", occupancy: 82, adr: 245 },
  { date: "2024-01-13", occupancy: 86, adr: 250 },
  { date: "2024-01-14", occupancy: 89, adr: 255 },
];

const mockRevenueData = [
  { date: "2024-01-01", revenue: 15000, expenses: 8000 },
  { date: "2024-01-02", revenue: 18000, expenses: 8500 },
  { date: "2024-01-03", revenue: 22000, expenses: 9000 },
  { date: "2024-01-04", revenue: 25000, expenses: 9500 },
  { date: "2024-01-05", revenue: 28000, expenses: 10000 },
  { date: "2024-01-06", revenue: 32000, expenses: 11000 },
  { date: "2024-01-07", revenue: 35000, expenses: 12000 },
];

const mockBookings: Booking[] = [
  {
    id: "1",
    tenantId: "1",
    propertyId: "1",
    confirmationNumber: "DTH-2024-0001",
    status: "confirmed",
    primaryGuestId: "1",
    primaryGuest: {
      id: "1",
      tenantId: "1",
      firstName: "John",
      lastName: "Smith",
      email: "john@example.com",
      guestType: "regular",
      isVip: false,
      isBlacklisted: false,
      totalStays: 5,
      totalNights: 15,
      totalRevenue: 3500,
      createdAt: "2023-01-01",
      updatedAt: "2024-01-15",
    },
    checkIn: "2024-02-15",
    checkOut: "2024-02-18",
    nights: 3,
    units: [{ id: "1", unitTypeId: "1", checkIn: "2024-02-15", checkOut: "2024-02-18", ratePerNight: 250, subtotal: 750 }],
    adultCount: 2,
    childCount: 0,
    infantCount: 0,
    source: "direct",
    pricing: {
      subtotal: 750,
      taxesTotal: 75,
      feesTotal: 50,
      discountsTotal: 0,
      total: 875,
      amountPaid: 875,
      balanceDue: 0,
      currency: "USD",
    },
    bookedAt: "2024-01-10T10:00:00Z",
  },
  {
    id: "2",
    tenantId: "1",
    propertyId: "1",
    confirmationNumber: "DTH-2024-0002",
    status: "checked_in",
    primaryGuestId: "2",
    primaryGuest: {
      id: "2",
      tenantId: "1",
      firstName: "Jane",
      lastName: "Doe",
      email: "jane@example.com",
      guestType: "vip",
      isVip: true,
      isBlacklisted: false,
      totalStays: 12,
      totalNights: 45,
      totalRevenue: 15000,
      createdAt: "2022-06-01",
      updatedAt: "2024-01-14",
    },
    checkIn: "2024-01-14",
    checkOut: "2024-01-17",
    nights: 3,
    units: [{ id: "2", unitTypeId: "2", checkIn: "2024-01-14", checkOut: "2024-01-17", ratePerNight: 350, subtotal: 1050 }],
    adultCount: 2,
    childCount: 1,
    infantCount: 0,
    source: "booking_com",
    pricing: {
      subtotal: 1050,
      taxesTotal: 105,
      feesTotal: 75,
      discountsTotal: 100,
      total: 1130,
      amountPaid: 1130,
      balanceDue: 0,
      currency: "USD",
    },
    actualCheckIn: "2024-01-14T15:30:00Z",
    bookedAt: "2024-01-01T08:00:00Z",
  },
  {
    id: "3",
    tenantId: "1",
    propertyId: "1",
    confirmationNumber: "DTH-2024-0003",
    status: "confirmed",
    primaryGuestId: "3",
    primaryGuest: {
      id: "3",
      tenantId: "1",
      firstName: "Michael",
      lastName: "Johnson",
      email: "michael@example.com",
      guestType: "regular",
      isVip: false,
      isBlacklisted: false,
      totalStays: 2,
      totalNights: 5,
      totalRevenue: 1200,
      createdAt: "2023-12-01",
      updatedAt: "2024-01-13",
    },
    checkIn: "2024-02-20",
    checkOut: "2024-02-25",
    nights: 5,
    units: [{ id: "3", unitTypeId: "1", checkIn: "2024-02-20", checkOut: "2024-02-25", ratePerNight: 280, subtotal: 1400 }],
    adultCount: 2,
    childCount: 2,
    infantCount: 0,
    source: "airbnb",
    pricing: {
      subtotal: 1400,
      taxesTotal: 140,
      feesTotal: 100,
      discountsTotal: 0,
      total: 1640,
      amountPaid: 820,
      balanceDue: 820,
      currency: "USD",
    },
    bookedAt: "2024-01-12T14:00:00Z",
  },
];

const mockUpcomingCheckins: Booking[] = [
  {
    id: "4",
    tenantId: "1",
    propertyId: "1",
    confirmationNumber: "DTH-2024-0004",
    status: "confirmed",
    primaryGuestId: "4",
    primaryGuest: {
      id: "4",
      tenantId: "1",
      firstName: "Sarah",
      lastName: "Williams",
      email: "sarah@example.com",
      guestType: "regular",
      isVip: false,
      isBlacklisted: false,
      totalStays: 1,
      totalNights: 2,
      totalRevenue: 500,
      createdAt: "2024-01-10",
      updatedAt: "2024-01-10",
    },
    checkIn: "2024-01-16",
    checkOut: "2024-01-19",
    nights: 3,
    units: [{ id: "4", unitTypeId: "1", checkIn: "2024-01-16", checkOut: "2024-01-19", ratePerNight: 200, subtotal: 600 }],
    adultCount: 2,
    childCount: 0,
    infantCount: 0,
    source: "direct",
    pricing: {
      subtotal: 600,
      taxesTotal: 60,
      feesTotal: 40,
      discountsTotal: 0,
      total: 700,
      amountPaid: 700,
      balanceDue: 0,
      currency: "USD",
    },
    bookedAt: "2024-01-08T10:00:00Z",
  },
  {
    id: "5",
    tenantId: "1",
    propertyId: "1",
    confirmationNumber: "DTH-2024-0005",
    status: "confirmed",
    primaryGuestId: "5",
    primaryGuest: {
      id: "5",
      tenantId: "1",
      firstName: "Robert",
      lastName: "Brown",
      email: "robert@example.com",
      guestType: "corporate",
      isVip: false,
      isBlacklisted: false,
      totalStays: 8,
      totalNights: 24,
      totalRevenue: 8000,
      createdAt: "2023-03-01",
      updatedAt: "2024-01-09",
    },
    checkIn: "2024-01-16",
    checkOut: "2024-01-18",
    nights: 2,
    units: [{ id: "5", unitTypeId: "2", checkIn: "2024-01-16", checkOut: "2024-01-18", ratePerNight: 300, subtotal: 600 }],
    adultCount: 1,
    childCount: 0,
    infantCount: 0,
    source: "corporate",
    pricing: {
      subtotal: 600,
      taxesTotal: 60,
      feesTotal: 254,
      discountsTotal: 60,
      total: 600,
      amountPaid: 0,
      balanceDue: 600,
      currency: "USD",
    },
    bookedAt: "2024-01-05T09:00:00Z",
  },
];

export function DashboardPage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();

  useEffect(() => {
    setBreadcrumbs([{ title: t("dashboard_page.title") }]);
  }, [setBreadcrumbs, t]);

  const metrics = getMockRevenueMetrics("Today");

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("dashboard_page.title")}</h1>
        <p className="text-muted-foreground mt-1">
          {t("dashboard_page.subtitle")}
        </p>
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Main Stats */}
      <StatsCards stats={mockStats} />

      {/* Analytics Summary */}
      <AnalyticsStats metrics={metrics} />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4">
          {/* Primary Chart */}
          <RevenueChart data={mockRevenueData} />
        </div>
        <div className="col-span-3 space-y-4">
          {/* Secondary Charts / Widgets */}
          <ActivityFeed />
          <BookingPaceChart data={mockBookingPaceData} />
        </div>
      </div>

      {/* Recent bookings and upcoming check-ins */}
      <div className="grid gap-4 md:grid-cols-2">
        <RecentBookings bookings={mockBookings} />
        <UpcomingCheckins bookings={mockUpcomingCheckins} />
      </div>
    </div>
  );
}
