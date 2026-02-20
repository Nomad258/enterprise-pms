import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Download, Printer } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn, formatCurrency } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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

import { ARAgingTable } from "@/components/reports/ar-aging-table";
import { RevenueReportTable } from "@/components/reports/revenue-report-table";
import {
    mockARAgingData,
    mockRevenueReportData,
    mockTaxReportData,
    mockNightAuditHistory
} from "@/lib/mock-reports-data";

export function ReportsPage() {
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
                        <h2 className="text-3xl font-bold tracking-tight">{t('nav.reports')}</h2>
                        <p className="text-muted-foreground">Financial reporting and audit history.</p>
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
                        <Button variant="outline">
                            <Printer className="mr-2 h-4 w-4" />
                            Print
                        </Button>
                        <Button>
                            <Download className="mr-2 h-4 w-4" />
                            Export
                        </Button>
                    </div>
                </div>

                <Tabs defaultValue="ar" className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="ar">A&R Aging</TabsTrigger>
                        <TabsTrigger value="revenue">Revenue Report</TabsTrigger>
                        <TabsTrigger value="tax">Tax Report</TabsTrigger>
                        <TabsTrigger value="audit">Night Audit History</TabsTrigger>
                    </TabsList>

                    <TabsContent value="ar" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Accounts Receivable Aging</CardTitle>
                                <CardDescription>
                                    Outstanding balances by aging period.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ARAgingTable data={mockARAgingData} />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="revenue" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Daily Revenue Report</CardTitle>
                                <CardDescription>
                                    Revenue breakdown by department for the selected period.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <RevenueReportTable data={mockRevenueReportData} />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="tax" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Tax Report</CardTitle>
                                <CardDescription>Tax collected by code.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Tax Code</TableHead>
                                                <TableHead>Description</TableHead>
                                                <TableHead className="text-right">Net Sales</TableHead>
                                                <TableHead className="text-right">Tax Amount</TableHead>
                                                <TableHead className="text-right font-bold">Total Collected</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {mockTaxReportData.map((entry) => (
                                                <TableRow key={entry.code}>
                                                    <TableCell className="font-medium">{entry.code}</TableCell>
                                                    <TableCell>{entry.description}</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(entry.uniqueBase)}</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(entry.taxAmount)}</TableCell>
                                                    <TableCell className="text-right font-bold">{formatCurrency(entry.uniqueBase + entry.taxAmount)}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="audit" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Night Audit Logs</CardTitle>
                                <CardDescription>History of completed night audits.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Audit Date</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Rooms Sold</TableHead>
                                                <TableHead className="text-right">Occ %</TableHead>
                                                <TableHead className="text-right">Total Revenue</TableHead>
                                                <TableHead className="text-right">Completed By</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {mockNightAuditHistory.map((entry) => (
                                                <TableRow key={entry.id}>
                                                    <TableCell className="font-medium">{format(new Date(entry.auditDate), "PP")}</TableCell>
                                                    <TableCell>
                                                        <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800">
                                                            {entry.status}
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="text-right">{entry.roomsSold}</TableCell>
                                                    <TableCell className="text-right">{entry.occupancyRate}%</TableCell>
                                                    <TableCell className="text-right">{formatCurrency(entry.totalRevenue)}</TableCell>
                                                    <TableCell className="text-right">{entry.completedBy}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </ScrollArea>
    );
}
