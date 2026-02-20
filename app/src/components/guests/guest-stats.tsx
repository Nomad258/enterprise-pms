import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { Moon, DollarSign, Calendar, Star } from "lucide-react";

interface GuestStatsProps {
    stats: {
        totalStays: number;
        totalNights: number;
        totalSpent: number;
        averageRate: number;
        lastStayDate: string;
    };
}

export function GuestStats({ stats }: GuestStatsProps) {
    const cards = [
        {
            title: "Total Spend",
            value: formatCurrency(stats.totalSpent),
            icon: DollarSign,
            description: "Lifetime revenue",
        },
        {
            title: "Total Nights",
            value: formatNumber(stats.totalNights),
            icon: Moon,
            description: "Nights stayed",
        },
        {
            title: "Total Stays",
            value: formatNumber(stats.totalStays),
            icon: Calendar,
            description: "Bookings completed",
        },
        {
            title: "Avg. Rate",
            value: formatCurrency(stats.averageRate),
            icon: Star,
            description: "Average nightly rate",
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-4">
            {cards.map((card) => (
                <Card key={card.title}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">{card.title}</CardTitle>
                        <card.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{card.value}</div>
                        <p className="text-xs text-muted-foreground">{card.description}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
