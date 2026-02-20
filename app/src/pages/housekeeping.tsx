import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sparkles,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  Bed,
} from "lucide-react";
import { getStatusColor } from "@/lib/utils";

// Mock housekeeping data
const mockTasks = [
  {
    id: "1",
    unitId: "101",
    unitNumber: "101",
    taskType: "cleaning",
    priority: "normal",
    status: "pending",
    assignedTo: "Maria G.",
    scheduledDate: "2024-01-15",
    estimatedMinutes: 30,
  },
  {
    id: "2",
    unitId: "102",
    unitNumber: "102",
    taskType: "cleaning",
    priority: "high",
    status: "in_progress",
    assignedTo: "John D.",
    scheduledDate: "2024-01-15",
    startedAt: "2024-01-15T09:00:00Z",
    estimatedMinutes: 30,
  },
  {
    id: "3",
    unitId: "103",
    unitNumber: "103",
    taskType: "inspection",
    priority: "normal",
    status: "completed",
    assignedTo: "Lisa M.",
    scheduledDate: "2024-01-15",
    completedAt: "2024-01-15T08:30:00Z",
    estimatedMinutes: 15,
  },
  {
    id: "4",
    unitId: "201",
    unitNumber: "201",
    taskType: "deep_clean",
    priority: "urgent",
    status: "pending",
    assignedTo: null,
    scheduledDate: "2024-01-15",
    estimatedMinutes: 60,
  },
];

const mockStats = {
  totalRooms: 150,
  clean: 85,
  dirty: 45,
  inspected: 15,
  inProgress: 5,
};

export function HousekeepingPage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("tasks");

  useEffect(() => {
    setBreadcrumbs([
      { title: t("nav.operations"), href: "/operations" },
      { title: t("housekeeping.title"), href: "/operations/housekeeping" },
    ]);
  }, [setBreadcrumbs, t]);

  const getTaskTypeLabel = (taskType: string) => {
    const key = `housekeeping.taskTypes.${taskType}` as const;
    return t(key);
  };

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("housekeeping.title")}</h1>
        <p className="text-muted-foreground mt-1">
          {t("housekeeping.subtitle")}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("housekeeping.stats.clean")}</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.clean}</div>
            <Progress value={(mockStats.clean / mockStats.totalRooms) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("housekeeping.stats.dirty")}</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.dirty}</div>
            <Progress value={(mockStats.dirty / mockStats.totalRooms) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("housekeeping.stats.inspected")}</CardTitle>
            <Sparkles className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.inspected}</div>
            <Progress value={(mockStats.inspected / mockStats.totalRooms) * 100} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t("housekeeping.stats.inProgress")}</CardTitle>
            <Clock className="h-4 w-4 text-violet-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockStats.inProgress}</div>
            <Progress value={(mockStats.inProgress / mockStats.totalRooms) * 100} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="tasks">{t("housekeeping.tabs.tasks")}</TabsTrigger>
          <TabsTrigger value="schedule">{t("housekeeping.tabs.schedule")}</TabsTrigger>
          <TabsTrigger value="staff">{t("housekeeping.tabs.staff")}</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("housekeeping.table.room")}</TableHead>
                  <TableHead>{t("housekeeping.table.taskType")}</TableHead>
                  <TableHead>{t("housekeeping.table.priority")}</TableHead>
                  <TableHead>{t("housekeeping.table.status")}</TableHead>
                  <TableHead>{t("housekeeping.table.assignedTo")}</TableHead>
                  <TableHead>{t("housekeeping.table.estTime")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockTasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Bed className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{task.unitNumber}</span>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{getTaskTypeLabel(task.taskType)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(task.priority)}>
                        {t(`maintenance.priority.${task.priority}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(task.status)}>
                        {t(`status.${task.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {task.assignedTo ? (
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3 text-muted-foreground" />
                          {task.assignedTo}
                        </div>
                      ) : (
                        <span className="text-muted-foreground">{t("housekeeping.table.unassigned")}</span>
                      )}
                    </TableCell>
                    <TableCell>{task.estimatedMinutes} {t("housekeeping.min")}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("housekeeping.schedule.title")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{t("housekeeping.schedule.comingSoon")}</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("housekeeping.staffMgmt.title")}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{t("housekeeping.staffMgmt.comingSoon")}</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
