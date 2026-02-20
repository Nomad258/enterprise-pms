import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDate, formatCurrency, getStatusColor } from "@/lib/utils";
import type { Booking } from "@/types";
import { ArrowRight, Calendar, User } from "lucide-react";

interface RecentBookingsProps {
  bookings: Booking[];
}

export function RecentBookings({ bookings }: RecentBookingsProps) {
  const { t } = useTranslation();

  return (
    <Card className="card-hover">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{t("dashboard_page.recentBookings")}</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/bookings">
            {t("view")} {t("all")}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] custom-scrollbar">
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Link
                key={booking.id}
                to={`/bookings/${booking.id}`}
                className="flex items-center justify-between rounded-lg border p-3 transition-all hover:bg-muted hover:shadow-sm"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">
                      {booking.primaryGuest?.firstName} {booking.primaryGuest?.lastName}
                    </span>
                    <Badge variant="secondary" className={getStatusColor(booking.status)}>
                      {t(`status.${booking.status}`)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(booking.checkIn)} - {formatDate(booking.checkOut)}
                    </span>
                    <span>{booking.nights} {t("bookings.nights")}</span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">
                    {formatCurrency(booking.pricing.total, booking.pricing.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {booking.confirmationNumber}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface UpcomingCheckinsProps {
  bookings: Booking[];
}

export function UpcomingCheckins({ bookings }: UpcomingCheckinsProps) {
  const { t } = useTranslation();

  return (
    <Card className="card-hover">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>{t("dashboard_page.upcomingCheckins")}</CardTitle>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/bookings/calendar">
            {t("bookings.calendarView")}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px] custom-scrollbar">
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center justify-between rounded-lg border p-3 transition-all hover:bg-muted hover:shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">
                      {booking.primaryGuest?.firstName} {booking.primaryGuest?.lastName}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {booking.units.length} unit{booking.units.length > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{formatDate(booking.checkIn)}</p>
                  <p className="text-xs text-muted-foreground">
                    {booking.adultCount} {t("bookingForm.adults")}
                    {booking.childCount > 0 && `, ${booking.childCount} ${t("bookingForm.children")}`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
