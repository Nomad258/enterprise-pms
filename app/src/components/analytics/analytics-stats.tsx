import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatPercentage } from "@/lib/utils";
import { TrendingUp, TrendingDown, DollarSign, Bed, Activity, PieChart } from "lucide-react";
import type { RevenueMetrics } from "@/types";

interface AnalyticsStatsProps {
    metrics: RevenueMetrics;
}

export function AnalyticsStats({ metrics }: AnalyticsStatsProps) {
    const cards = [
        {
            title: "RevPAR",
            value: formatCurrency(metrics.revpar),
            icon: TrendingUp,
            change: "+12.5%",
            positive: true,
            description: "Revenue Per Available Room"
        },
        {
            title: "ADR",
            value: formatCurrency(metrics.adr),
            icon: DollarSign,
            change: "+5.2%",
            positive: true,
            description: "Average Daily Rate"
        },
        {
            title: "Occupancy",
            value: formatPercentage(metrics.occupancyRate),
            icon: Bed,
            change: "+8.1%",
            positive: true,
            description: "Occupancy Rate"
        },
        {
            title: "TRevPAR",
            value: formatCurrency(metrics.trevpar),
            icon: PieChart,
            change: "+15.3%",
            positive: true,
            description: "Total RevPAR"
        },
        {
            title: "GOPPAR",
            value: formatCurrency(metrics.goppar),
            icon: Activity,
            change: "+18.2%",
            positive: true,
            description: "Gross Operating Profit per Room"
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            {cards.map((card) => (
                <Card key={card.title} className="card-hover">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                        <card.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{card.value}</div>
                        <div className="flex items-center text-xs text-muted-foreground mt-1">
                            {card.positive ? (
                                <TrendingUp className="mr-1 h-3 w-3 text-emerald-500" />
                            ) : (
                                <TrendingDown className="mr-1 h-3 w-3 text-red-500" />
                            )}
                            <span className={card.positive ? "text-emerald-500" : "text-red-500"}>
                                {card.change}
                            </span>
                            <span className="ml-1 truncate" title={card.description}>vs last month</span>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
