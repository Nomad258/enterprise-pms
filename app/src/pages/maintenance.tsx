import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  Hammer,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Bed,
  User,
  Wrench,
} from "lucide-react";
import { formatDate, getStatusColor } from "@/lib/utils";

// Mock maintenance tickets
const mockTickets = [
  {
    id: "1",
    ticketNumber: "MT-2024-001",
    unitNumber: "205",
    category: "plumbing",
    priority: "high",
    title: "Leaking faucet",
    description: "Bathroom sink faucet is leaking continuously",
    status: "open",
    reportedBy: "Housekeeping",
    reportedAt: "2024-01-15T08:00:00Z",
    assignedTo: null,
  },
  {
    id: "2",
    ticketNumber: "MT-2024-002",
    unitNumber: "312",
    category: "hvac",
    priority: "urgent",
    title: "AC not working",
    description: "Air conditioning unit not cooling the room",
    status: "in_progress",
    reportedBy: "Guest",
    reportedAt: "2024-01-15T07:30:00Z",
    assignedTo: "Mike R.",
    startedAt: "2024-01-15T09:00:00Z",
  },
  {
    id: "3",
    ticketNumber: "MT-2024-003",
    unitNumber: "108",
    category: "electrical",
    priority: "medium",
    title: "Light fixture flickering",
    description: "Bedroom light fixture is flickering",
    status: "completed",
    reportedBy: "Guest",
    reportedAt: "2024-01-14T16:00:00Z",
    assignedTo: "John D.",
    completedAt: "2024-01-15T10:00:00Z",
  },
];

export function MaintenancePage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("open");

  useEffect(() => {
    setBreadcrumbs([
      { title: t("nav.operations"), href: "/operations" },
      { title: t("maintenance.title"), href: "/operations/maintenance" },
    ]);
  }, [setBreadcrumbs, t]);

  const filteredTickets = mockTickets.filter((ticket) => {
    if (activeTab === "open") return ["open", "assigned", "in_progress"].includes(ticket.status);
    if (activeTab === "completed") return ticket.status === "completed";
    return true;
  });

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("maintenance.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {t("maintenance.subtitle")}
          </p>
        </div>
        <Button className="gradient-primary hover:opacity-90 transition-all shadow-lg">
          <Plus className="mr-2 h-4 w-4" />
          {t("maintenance.newTicket")}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("maintenance.stats.openTickets")}</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("maintenance.stats.inProgress")}</CardTitle>
            <Clock className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("maintenance.stats.completedToday")}</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("maintenance.stats.avgResolution")}</CardTitle>
            <Wrench className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.2h</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="open">{t("maintenance.tabs.open")}</TabsTrigger>
          <TabsTrigger value="completed">{t("maintenance.tabs.completed")}</TabsTrigger>
          <TabsTrigger value="all">{t("maintenance.tabs.all")}</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("maintenance.table.ticketNumber")}</TableHead>
                  <TableHead>{t("maintenance.table.room")}</TableHead>
                  <TableHead>{t("maintenance.table.issue")}</TableHead>
                  <TableHead>{t("maintenance.table.category")}</TableHead>
                  <TableHead>{t("maintenance.table.priority")}</TableHead>
                  <TableHead>{t("maintenance.table.status")}</TableHead>
                  <TableHead>{t("maintenance.table.assignedTo")}</TableHead>
                  <TableHead>{t("maintenance.table.reported")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-medium">{ticket.ticketNumber}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Bed className="h-4 w-4 text-muted-foreground" />
                        {ticket.unitNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{ticket.title}</p>
                        <p className="text-sm text-muted-foreground truncate max-w-[200px]">
                          {ticket.description}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>{t(`maintenance.categories.${ticket.category}`)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(ticket.priority)}>
                        {t(`maintenance.priority.${ticket.priority}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(ticket.status)}>
                        {t(`status.${ticket.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {ticket.assignedTo ? (
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3 text-muted-foreground" />
                          {ticket.assignedTo}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">{t("maintenance.table.unassigned")}</span>
                      )}
                    </TableCell>
                    <TableCell>{formatDate(ticket.reportedAt)}</TableCell>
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
