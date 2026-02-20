import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercentage, formatNumber } from "@/lib/utils";
import { TrendingUp, TrendingDown, Users, Bed, DollarSign, Calendar } from "lucide-react";
import type { DashboardStats } from "@/types";

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const { t } = useTranslation();

  const cards = [
    {
      titleKey: "dashboard_page.occupancyRate",
      value: formatPercentage(stats.occupancy.rate),
      change: stats.occupancy.change,
      icon: Bed,
      description: t("dashboard_page.fromLastMonth"),
    },
    {
      titleKey: "dashboard_page.adr",
      value: formatCurrency(stats.adr.value),
      change: stats.adr.change,
      icon: DollarSign,
      description: t("dashboard_page.fromLastMonth"),
    },
    {
      titleKey: "dashboard_page.revpar",
      value: formatCurrency(stats.revpar.value),
      change: stats.revpar.change,
      icon: TrendingUp,
      description: t("dashboard_page.fromLastMonth"),
    },
    {
      titleKey: "dashboard_page.revenue",
      value: formatCurrency(stats.revenue.value),
      change: stats.revenue.change,
      icon: DollarSign,
      description: t("dashboard_page.fromLastMonth"),
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.titleKey} className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{t(card.titleKey)}</CardTitle>
            <card.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              {card.change > 0 ? (
                <>
                  <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                  <span className="text-emerald-500">+{card.change}%</span>
                </>
              ) : (
                <>
                  <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                  <span className="text-red-500">{card.change}%</span>
                </>
              )}
              <span className="ml-1">{card.description}</span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function QuickStats({ stats }: { stats: DashboardStats }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("dashboard_page.arrivals")}</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatNumber(stats.arrivals)}</div>
          <p className="text-xs text-muted-foreground">{t("dashboard_page.rooms")}</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("dashboard_page.departures")}</CardTitle>
          <Calendar className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatNumber(stats.departures)}</div>
          <p className="text-xs text-muted-foreground">{t("dashboard_page.rooms")}</p>
        </CardContent>
      </Card>

      <Card className="card-hover">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("dashboard_page.inHouse")}</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatNumber(stats.inHouse)}</div>
          <p className="text-xs text-muted-foreground">{t("dashboard_page.guests")}</p>
        </CardContent>
      </Card>
    </div>
  );
}
