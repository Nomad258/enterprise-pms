import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import {
    Calendar as CalendarIcon,
    Plus,
    Filter,
    Search,
    MoreHorizontal,
    Edit,
    Trash2,
    Copy
} from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { RateCalendar } from "@/components/rates/rate-calendar";
import { mockRatePlans, mockRateCalendar, mockSeasons } from "@/lib/mock-rate-data";

export function RateManagementPage() {
    const { t } = useTranslation();
    const [date, setDate] = useState<DateRange | undefined>({
        from: new Date(2024, 0, 1),
        to: new Date(2024, 0, 7),
    });

    return (
        <ScrollArea className="h-full">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">{t('nav.rateManagement')}</h2>
                        <p className="text-muted-foreground">Manage pricing, availability, and rate plans.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button className="gradient-primary">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Rate Plan
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="calendar" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="calendar">Rate Calendar</TabsTrigger>
                        <TabsTrigger value="plans">Rate Plans</TabsTrigger>
                        <TabsTrigger value="seasons">Seasons</TabsTrigger>
                    </TabsList>

                    <TabsContent value="calendar" className="space-y-4">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <div>
                                    <CardTitle>Rate & Availability Calendar</CardTitle>
                                    <CardDescription>View and modify daily rates.</CardDescription>
                                </div>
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
                                    <Button variant="outline">Bulk Update</Button>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <RateCalendar data={mockRateCalendar} />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="plans" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Active Rate Plans</CardTitle>
                                <CardDescription>Configure pricing strategies and packages.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Code</TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Type</TableHead>
                                                <TableHead>Base Rate</TableHead>
                                                <TableHead>Validity</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="w-[50px]"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {mockRatePlans.map((plan) => (
                                                <TableRow key={plan.id}>
                                                    <TableCell className="font-medium">{plan.code}</TableCell>
                                                    <TableCell>
                                                        <div>{plan.name}</div>
                                                        <div className="text-xs text-muted-foreground">{plan.description}</div>
                                                    </TableCell>
                                                    <TableCell className="capitalize">{plan.type}</TableCell>
                                                    <TableCell>{formatCurrency(plan.baseRate, plan.currency)}</TableCell>
                                                    <TableCell className="text-xs">
                                                        {format(new Date(plan.validFrom), "MMM d")} - {format(new Date(plan.validTo), "MMM d, yyyy")}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant={plan.status === 'active' ? 'default' : 'secondary'}>
                                                            {plan.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                                    <span className="sr-only">Open menu</span>
                                                                    <MoreHorizontal className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                                <DropdownMenuItem>
                                                                    <Edit className="mr-2 h-4 w-4" /> Edit
                                                                </DropdownMenuItem>
                                                                <DropdownMenuItem>
                                                                    <Copy className="mr-2 h-4 w-4" /> Duplicate
                                                                </DropdownMenuItem>
                                                                <DropdownMenuSeparator />
                                                                <DropdownMenuItem className="text-red-500">
                                                                    <Trash2 className="mr-2 h-4 w-4" /> Archive
                                                                </DropdownMenuItem>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="seasons" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Season Configuration</CardTitle>
                                <CardDescription>Define seasonality for automated rate adjustments.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid gap-4 md:grid-cols-3">
                                    {mockSeasons.map((season) => (
                                        <Card key={season.id} className="border-l-4" style={{ borderLeftColor: season.color }}>
                                            <CardHeader className="pb-2">
                                                <div className="flex justify-between">
                                                    <CardTitle className="text-lg">{season.name}</CardTitle>
                                                    <Badge variant="outline">{season.rateMultiplier}x Rate</Badge>
                                                </div>
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-sm text-muted-foreground">
                                                    {format(new Date(season.startDate), "MMM d")} - {format(new Date(season.endDate), "MMM d")}
                                                </div>
                                                <div className="mt-2 text-xs font-semibold uppercase text-muted-foreground">
                                                    {season.type} Season
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </ScrollArea>
    );
}
