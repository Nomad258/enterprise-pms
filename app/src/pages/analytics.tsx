import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Download } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { AnalyticsStats } from "@/components/analytics/analytics-stats";
import { OccupancyChart, RevenueChart } from "@/components/charts/occupancy-chart";
import { RevenueBreakdownChart } from "@/components/charts/revenue-breakdown-chart";
import { BookingPaceChart } from "@/components/charts/booking-pace-chart";
import { getMockRevenueMetrics, mockRevenueSourceData, mockBookingPaceData } from "@/lib/mock-analytics-data";

// Reuse mock data from dashboard for occupancy/revenue charts for now
const mockOccupancyData = [
    { date: "2024-01-01", occupancy: 65, adr: 220 },
    { date: "2024-01-02", occupancy: 72, adr: 225 },
    { date: "2024-01-03", occupancy: 78, adr: 230 },
    { date: "2024-01-04", occupancy: 82, adr: 235 },
    { date: "2024-01-05", occupancy: 85, adr: 240 },
    { date: "2024-01-06", occupancy: 90, adr: 250 },
    { date: "2024-01-07", occupancy: 88, adr: 245 },
];

const mockRevenueData = [
    { date: "2024-01-01", revenue: 20000, expenses: 8000 },
    { date: "2024-01-02", revenue: 22000, expenses: 8500 },
    { date: "2024-01-03", revenue: 24000, expenses: 9000 },
    { date: "2024-01-04", revenue: 25000, expenses: 9500 },
    { date: "2024-01-05", revenue: 28000, expenses: 10000 },
    { date: "2024-01-06", revenue: 32000, expenses: 11000 },
    { date: "2024-01-07", revenue: 35000, expenses: 12000 },
];

export function AnalyticsPage() {
    const { t } = useTranslation();
    const [date, setDate] = useState<DateRange | undefined>({
        from: new Date(2024, 0, 1),
        to: new Date(2024, 0, 7),
    });

    const metrics = getMockRevenueMetrics("Jan 2024");

    return (
        <ScrollArea className="h-full">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
                    <h2 className="text-3xl font-bold tracking-tight">{t('nav.analytics')}</h2>
                    <div className="flex items-center space-x-2">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    id="date"
                                    variant={"outline"}
                                    className={cn(
                                        "w-[260px] justify-start text-left font-normal",
                                        !date && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {date?.from ? (
                                        date.to ? (
                                            <>
                                                {format(date.from, "LLL dd, y")} -{" "}
                                                {format(date.to, "LLL dd, y")}
                                            </>
                                        ) : (
                                            format(date.from, "LLL dd, y")
                                        )
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="end">
                                <Calendar
                                    initialFocus
                                    mode="range"
                                    defaultMonth={date?.from}
                                    selected={date}
                                    onSelect={setDate}
                                    numberOfMonths={2}
                                />
                            </PopoverContent>
                        </Popover>
                        <Button>
                            <Download className="mr-2 h-4 w-4" />
                            Export
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="overview" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="revenue">Revenue</TabsTrigger>
                        <TabsTrigger value="occupancy">Occupancy</TabsTrigger>
                        <TabsTrigger value="channels">Channels</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                        <AnalyticsStats metrics={metrics} />

                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                            <div className="col-span-4">
                                <OccupancyChart data={mockOccupancyData} />
                            </div>
                            <div className="col-span-3">
                                <RevenueBreakdownChart data={mockRevenueSourceData} />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                            <div className="col-span-4">
                                <RevenueChart data={mockRevenueData} />
                            </div>
                            <div className="col-span-3">
                                <BookingPaceChart data={mockBookingPaceData} />
                            </div>
                        </div>
                    </TabsContent>

                    <TabsContent value="revenue" className="space-y-4">
                        <AnalyticsStats metrics={metrics} />
                        <RevenueChart data={mockRevenueData} />
                        <RevenueBreakdownChart data={mockRevenueSourceData} />
                    </TabsContent>

                    <TabsContent value="occupancy" className="space-y-4">
                        <AnalyticsStats metrics={metrics} />
                        <OccupancyChart data={mockOccupancyData} />
                        <BookingPaceChart data={mockBookingPaceData} />
                    </TabsContent>
                </Tabs>
            </div>
        </ScrollArea>
    );
}
