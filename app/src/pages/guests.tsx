import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Search,
  Plus,
  Filter,
  Eye,
  Mail,
  Phone,
  Star,
} from "lucide-react";
import { formatDate, formatCurrency, getInitials } from "@/lib/utils";
import type { Guest } from "@/types";

// Mock guests data
const mockGuests: Guest[] = [
  {
    id: "1",
    tenantId: "1",
    firstName: "John",
    lastName: "Smith",
    email: "john.smith@example.com",
    phone: "+1-555-123-4567",
    guestType: "regular",
    isVip: false,
    isBlacklisted: false,
    totalStays: 5,
    totalNights: 15,
    totalRevenue: 3500,
    lastStayDate: "2024-01-10",
    createdAt: "2023-01-01",
    updatedAt: "2024-01-15",
  },
  {
    id: "2",
    tenantId: "1",
    firstName: "Jane",
    lastName: "Doe",
    email: "jane.doe@example.com",
    phone: "+1-555-987-6543",
    guestType: "vip",
    isVip: true,
    isBlacklisted: false,
    totalStays: 12,
    totalNights: 45,
    totalRevenue: 15000,
    lastStayDate: "2024-01-14",
    createdAt: "2022-06-01",
    updatedAt: "2024-01-14",
  },
  {
    id: "3",
    tenantId: "1",
    firstName: "Michael",
    lastName: "Johnson",
    email: "michael.j@example.com",
    phone: "+1-555-456-7890",
    guestType: "regular",
    isVip: false,
    isBlacklisted: false,
    totalStays: 2,
    totalNights: 5,
    totalRevenue: 1200,
    lastStayDate: "2024-01-13",
    createdAt: "2023-12-01",
    updatedAt: "2024-01-13",
  },
  {
    id: "4",
    tenantId: "1",
    firstName: "Sarah",
    lastName: "Williams",
    email: "sarah.w@example.com",
    phone: "+1-555-321-0987",
    guestType: "corporate",
    isVip: false,
    isBlacklisted: false,
    totalStays: 8,
    totalNights: 24,
    totalRevenue: 8000,
    companyName: "TechCorp Inc.",
    lastStayDate: "2024-01-05",
    createdAt: "2023-03-01",
    updatedAt: "2024-01-05",
  },
];

export function GuestsPage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setBreadcrumbs([
      { title: t("guests.title"), href: "/guests" },
    ]);
  }, [setBreadcrumbs, t]);

  const filteredGuests = mockGuests.filter(
    (guest) =>
      guest.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guest.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guest.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guest.phone?.includes(searchQuery)
  );

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("guests.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {t("guests.subtitle")}
          </p>
        </div>
        <Button asChild className="gradient-primary hover:opacity-90 transition-all shadow-lg">
          <Link to="/guests/new">
            <Plus className="mr-2 h-4 w-4" />
            {t("guests.addGuest")}
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={t("guests.searchGuests")}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="mr-2 h-4 w-4" />
          {t("bookings.filters")}
        </Button>
      </div>

      {/* Guests table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("bookings.guest")}</TableHead>
              <TableHead>{t("guests.contact")}</TableHead>
              <TableHead>{t("guests.type")}</TableHead>
              <TableHead>{t("guests.stays")}</TableHead>
              <TableHead>{t("guests.revenue")}</TableHead>
              <TableHead>{t("guests.lastStay")}</TableHead>
              <TableHead className="w-[50px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredGuests.map((guest) => (
              <TableRow key={guest.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback>{getInitials(guest.firstName, guest.lastName)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">
                          {guest.firstName} {guest.lastName}
                        </span>
                        {guest.isVip && (
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        )}
                      </div>
                      {guest.companyName && (
                        <p className="text-sm text-muted-foreground">{guest.companyName}</p>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    {guest.email && (
                      <div className="flex items-center gap-1 text-sm">
                        <Mail className="h-3 w-3 text-muted-foreground" />
                        {guest.email}
                      </div>
                    )}
                    {guest.phone && (
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="h-3 w-3 text-muted-foreground" />
                        {guest.phone}
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">
                    {t(`guests.${guest.guestType}`)}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <p>{guest.totalStays} {t("guests.stays")}</p>
                    <p className="text-muted-foreground">{guest.totalNights} {t("bookings.nights")}</p>
                  </div>
                </TableCell>
                <TableCell>
                  {formatCurrency(guest.totalRevenue)}
                </TableCell>
                <TableCell>
                  {guest.lastStayDate ? formatDate(guest.lastStayDate) : "-"}
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" asChild>
                    <Link to={`/guests/${guest.id}`}>
                      <Eye className="h-4 w-4" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
