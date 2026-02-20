import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Building2,
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Eye,
  Settings,
  MapPin,
  Bed,
  TrendingUp,
  Grid3X3,
  List,
} from "lucide-react";
import { getStatusColor } from "@/lib/utils";
import type { Property } from "@/types";

// Mock properties data
const defaultSettings = {
  checkInTime: "15:00",
  checkOutTime: "11:00",
  timezone: "America/New_York",
  currency: "USD",
  language: "en",
};

const mockProperties: Property[] = [
  {
    id: "1",
    tenantId: "1",
    name: "Downtown Hotel",
    code: "DTH",
    propertyType: "hotel",
    status: "active",
    address: {
      line1: "123 Main Street",
      city: "New York",
      state: "NY",
      country: "US",
      postalCode: "10001",
    },
    contact: { email: "info@downtownhotel.com", phone: "+1-555-123-4567" },
    settings: defaultSettings,
    amenities: ["wifi", "pool", "gym"],
    stats: {
      totalUnits: 150,
      activeUnits: 145,
      occupiedUnits: 114,
      occupancyRate: 78.5,
      adr: 245,
      revpar: 192.3,
    },
    createdAt: "2023-01-01",
    updatedAt: "2024-01-15",
  },
  {
    id: "2",
    tenantId: "1",
    name: "Seaside Villa",
    code: "SSV",
    propertyType: "villa",
    status: "active",
    address: {
      line1: "456 Ocean Drive",
      city: "Miami",
      state: "FL",
      country: "US",
      postalCode: "33101",
    },
    contact: { email: "info@seasidevilla.com", phone: "+1-555-987-6543" },
    settings: { ...defaultSettings, timezone: "America/New_York" },
    amenities: ["wifi", "pool", "spa", "beach"],
    stats: {
      totalUnits: 200,
      activeUnits: 195,
      occupiedUnits: 170,
      occupancyRate: 85.2,
      adr: 350,
      revpar: 298.2,
    },
    createdAt: "2023-06-01",
    updatedAt: "2024-01-15",
  },
  {
    id: "3",
    tenantId: "1",
    name: "Mountain Lodge",
    code: "MTL",
    propertyType: "hostel",
    status: "inactive",
    address: {
      line1: "789 Summit Road",
      city: "Denver",
      state: "CO",
      country: "US",
      postalCode: "80201",
    },
    contact: { email: "info@mountainlodge.com", phone: "+1-555-456-7890" },
    settings: { ...defaultSettings, timezone: "America/Denver" },
    amenities: ["wifi", "fireplace", "hiking"],
    stats: {
      totalUnits: 75,
      activeUnits: 70,
      occupiedUnits: 32,
      occupancyRate: 42.1,
      adr: 180,
      revpar: 75.8,
    },
    createdAt: "2024-01-01",
    updatedAt: "2024-01-15",
  },
];

export function PropertiesPage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  useEffect(() => {
    setBreadcrumbs([
      { title: t("properties.title"), href: "/properties" },
    ]);
  }, [setBreadcrumbs, t]);

  const filteredProperties = useMemo(() => {
    return mockProperties.filter(
      (property) =>
        property.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        property.address.city.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("properties.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {t("properties.subtitle")}
          </p>
        </div>
        <Button asChild className="gradient-primary hover:opacity-90 transition-all shadow-lg">
          <Link to="/properties/new">
            <Plus className="mr-2 h-4 w-4" />
            {t("properties.addProperty")}
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={t("properties.searchProperties")}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={viewMode === "grid" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("grid")}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "default" : "outline"}
            size="icon"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Properties display */}
      {viewMode === "grid" ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("properties.title")}</TableHead>
                <TableHead>{t("propertyForm.location")}</TableHead>
                <TableHead>{t("bookings.status")}</TableHead>
                <TableHead>{t("properties.totalUnits")}</TableHead>
                <TableHead>{t("properties.occupancy")}</TableHead>
                <TableHead>{t("properties.revpar")}</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProperties.map((property) => (
                <TableRow key={property.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Building2 className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">{property.name}</p>
                        <p className="text-sm text-muted-foreground">{property.code}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3 w-3" />
                      {property.address.city}, {property.address.state}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(property.status)}>
                      {t(`status.${property.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Bed className="h-4 w-4 text-muted-foreground" />
                      {property.stats?.totalUnits}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="h-4 w-4 text-muted-foreground" />
                      {property.stats?.occupancyRate}%
                    </div>
                  </TableCell>
                  <TableCell>
                    ${property.stats?.revpar}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/properties/${property.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            {t("view")}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={`/properties/${property.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            {t("edit")}
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={`/properties/${property.id}/settings`}>
                            <Settings className="mr-2 h-4 w-4" />
                            {t("settings.title")}
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}

function PropertyCard({ property }: { property: Property }) {
  const { t } = useTranslation();

  return (
    <Card className="card-hover">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">{property.name}</CardTitle>
              <p className="text-sm text-muted-foreground">{property.code}</p>
            </div>
          </div>
          <Badge className={getStatusColor(property.status)}>
            {t(`status.${property.status}`)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-1 text-sm text-muted-foreground">
          <MapPin className="h-4 w-4" />
          {property.address.line1}, {property.address.city}
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold">{property.stats?.totalUnits}</p>
            <p className="text-xs text-muted-foreground">{t("properties.totalUnits")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">{property.stats?.occupancyRate}%</p>
            <p className="text-xs text-muted-foreground">{t("properties.occupancy")}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold">${property.stats?.revpar}</p>
            <p className="text-xs text-muted-foreground">{t("properties.revpar")}</p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" asChild>
            <Link to={`/properties/${property.id}`}>{t("view")}</Link>
          </Button>
          <Button variant="outline" size="icon" asChild>
            <Link to={`/properties/${property.id}/edit`}>
              <Edit className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
