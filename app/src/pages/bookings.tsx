import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Calendar,
  Search,
  Plus,
  Filter,
  Eye,
  User,
} from "lucide-react";
import { formatDate, formatCurrency, getStatusColor } from "@/lib/utils";
import type { Booking } from "@/types";

// Mock bookings data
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
    status: "checked_out",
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
    checkIn: "2024-01-10",
    checkOut: "2024-01-13",
    nights: 3,
    units: [{ id: "3", unitTypeId: "1", checkIn: "2024-01-10", checkOut: "2024-01-13", ratePerNight: 280, subtotal: 840 }],
    adultCount: 2,
    childCount: 0,
    infantCount: 0,
    source: "airbnb",
    pricing: {
      subtotal: 840,
      taxesTotal: 84,
      feesTotal: 50,
      discountsTotal: 0,
      total: 974,
      amountPaid: 974,
      balanceDue: 0,
      currency: "USD",
    },
    actualCheckIn: "2024-01-10T14:00:00Z",
    actualCheckOut: "2024-01-13T11:00:00Z",
    bookedAt: "2024-01-05T16:00:00Z",
  },
  {
    id: "4",
    tenantId: "1",
    propertyId: "1",
    confirmationNumber: "DTH-2024-0004",
    status: "cancelled",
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
    checkIn: "2024-01-20",
    checkOut: "2024-01-22",
    nights: 2,
    units: [{ id: "4", unitTypeId: "1", checkIn: "2024-01-20", checkOut: "2024-01-22", ratePerNight: 200, subtotal: 400 }],
    adultCount: 2,
    childCount: 0,
    infantCount: 0,
    source: "direct",
    pricing: {
      subtotal: 400,
      taxesTotal: 40,
      feesTotal: 30,
      discountsTotal: 0,
      total: 470,
      amountPaid: 0,
      balanceDue: 0,
      currency: "USD",
    },
    cancelledAt: "2024-01-12T09:00:00Z",
    cancellationReason: "Change of plans",
    bookedAt: "2024-01-08T10:00:00Z",
  },
];

export function BookingsPage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    setBreadcrumbs([
      { title: t("bookings.title"), href: "/bookings" },
    ]);
  }, [setBreadcrumbs, t]);

  const filteredBookings = mockBookings.filter((booking) => {
    const matchesSearch =
      booking.confirmationNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.primaryGuest?.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      booking.primaryGuest?.lastName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab =
      activeTab === "all" ||
      (activeTab === "upcoming" && ["confirmed", "tentative"].includes(booking.status)) ||
      (activeTab === "inhouse" && booking.status === "checked_in") ||
      (activeTab === "past" && ["checked_out", "cancelled", "no_show"].includes(booking.status));

    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("bookings.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {t("bookings.subtitle")}
          </p>
        </div>
        <Button asChild className="gradient-primary hover:opacity-90 transition-all shadow-lg">
          <Link to="/bookings/new">
            <Plus className="mr-2 h-4 w-4" />
            {t("bookings.newBooking")}
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={t("bookings.searchBookings")}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="mr-2 h-4 w-4" />
          {t("bookings.filters")}
        </Button>
        <Button variant="outline" asChild>
          <Link to="/bookings/calendar">
            <Calendar className="mr-2 h-4 w-4" />
            {t("bookings.calendarView")}
          </Link>
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">{t("bookings.allBookings")}</TabsTrigger>
          <TabsTrigger value="upcoming">{t("bookings.upcoming")}</TabsTrigger>
          <TabsTrigger value="inhouse">{t("bookings.inHouse")}</TabsTrigger>
          <TabsTrigger value="past">{t("bookings.past")}</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("bookings.confirmationNumber")}</TableHead>
                  <TableHead>{t("bookings.guest")}</TableHead>
                  <TableHead>{t("bookings.dates")}</TableHead>
                  <TableHead>{t("bookings.status")}</TableHead>
                  <TableHead>{t("bookings.source")}</TableHead>
                  <TableHead>{t("bookings.total")}</TableHead>
                  <TableHead>{t("bookings.balance")}</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell>
                      <Link
                        to={`/bookings/${booking.id}`}
                        className="font-medium hover:underline"
                      >
                        {booking.confirmationNumber}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {booking.primaryGuest?.firstName} {booking.primaryGuest?.lastName}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">
                          {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">{booking.nights} {t("bookings.nights")}</p>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(booking.status)}>
                        {t(`status.${booking.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="capitalize">{booking.source.replace("_", " ")}</span>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(booking.pricing.total, booking.pricing.currency)}
                    </TableCell>
                    <TableCell>
                      {booking.pricing.balanceDue > 0 ? (
                        <span className="text-red-500">
                          {formatCurrency(booking.pricing.balanceDue, booking.pricing.currency)}
                        </span>
                      ) : (
                        <span className="text-emerald-500">{t("bookings.paid")}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="icon" asChild>
                        <Link to={`/bookings/${booking.id}`}>
                          <Eye className="h-4 w-4" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
