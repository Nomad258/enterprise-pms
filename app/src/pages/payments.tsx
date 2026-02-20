import { useState } from "react";
import { useTranslation } from "react-i18next";
import { format } from "date-fns";
import {
    Calendar as CalendarIcon,
    Download,
    Plus,
    Search,
    Filter,
    CreditCard,
    Building,
    Banknote,
    Smartphone,
    Eye,
    RefreshCcw
} from "lucide-react";
import type { DateRange } from "react-day-picker";

import { cn, formatCurrency, formatDate } from "@/lib/utils";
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { RevenueBreakdownChart } from "@/components/charts/revenue-breakdown-chart";
import { mockPaymentTransactions, mockPaymentMethodsData } from "@/lib/mock-payments-data";

export function PaymentsPage() {
    const { t } = useTranslation();
    const [date, setDate] = useState<DateRange | undefined>({
        from: new Date(2024, 0, 1),
        to: new Date(2024, 0, 14),
    });
    const [searchQuery, setSearchQuery] = useState("");

    const filteredTransactions = mockPaymentTransactions.filter(tx =>
        tx.guestName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tx.reference.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (tx.invoiceId && tx.invoiceId.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const getMethodIcon = (method: string) => {
        switch (method) {
            case 'credit_card': return <CreditCard className="h-4 w-4" />;
            case 'bank_transfer': return <Building className="h-4 w-4" />;
            case 'cash': return <Banknote className="h-4 w-4" />;
            case 'mobile_pay': return <Smartphone className="h-4 w-4" />;
            default: return <CreditCard className="h-4 w-4" />;
        }
    };

    return (
        <ScrollArea className="h-full">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">{t('nav.payments')}</h2>
                        <p className="text-muted-foreground">Manage transactions, refunds, and payment methods.</p>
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
                        <Button className="gradient-primary">
                            <Plus className="mr-2 h-4 w-4" />
                            Record Payment
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <div className="col-span-4">
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle>Recent Transactions</CardTitle>
                                <CardDescription>
                                    View and manage all payment activities.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between mb-4">
                                    <div className="relative flex-1 max-w-sm">
                                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            type="search"
                                            placeholder="Search transactions..."
                                            className="pl-8"
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                        />
                                    </div>
                                    <Button variant="outline" size="sm">
                                        <Filter className="mr-2 h-4 w-4" />
                                        Filter
                                    </Button>
                                </div>

                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Reference</TableHead>
                                                <TableHead>Guest</TableHead>
                                                <TableHead>Method</TableHead>
                                                <TableHead>Date</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Amount</TableHead>
                                                <TableHead className="w-[50px]"></TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {filteredTransactions.map((tx) => (
                                                <TableRow key={tx.id}>
                                                    <TableCell className="font-medium">
                                                        <div className="flex flex-col">
                                                            <span>{tx.reference}</span>
                                                            <span className="text-xs text-muted-foreground">{tx.type}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{tx.guestName}</TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            {getMethodIcon(tx.method)}
                                                            <span className="capitalize">{tx.method.replace('_', ' ')}</span>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>{formatDate(tx.processedAt)}</TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant={tx.status === 'completed' ? 'default' : tx.status === 'failed' ? 'destructive' : 'secondary'}
                                                            className={tx.status === 'completed' ? 'bg-green-500 hover:bg-green-600' : ''}
                                                        >
                                                            {tx.status}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className={cn(
                                                        "text-right font-bold",
                                                        tx.type === 'refund' ? "text-red-500" : "text-emerald-500"
                                                    )}>
                                                        {tx.type === 'refund' ? '-' : ''}{formatCurrency(tx.amount)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                    <div className="col-span-3 space-y-4">
                        <RevenueBreakdownChart data={mockPaymentMethodsData} />

                        <Card>
                            <CardHeader>
                                <CardTitle>Daily Collections</CardTitle>
                                <CardDescription>Payment collection summary.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between border-b pb-2">
                                        <span className="text-sm font-medium">Today</span>
                                        <span className="font-bold">{formatCurrency(2500)}</span>
                                    </div>
                                    <div className="flex items-center justify-between border-b pb-2">
                                        <span className="text-sm font-medium">Yesterday</span>
                                        <span className="font-bold">{formatCurrency(3100)}</span>
                                    </div>
                                    <div className="flex items-center justify-between border-b pb-2">
                                        <span className="text-sm font-medium">This Week</span>
                                        <span className="font-bold">{formatCurrency(18500)}</span>
                                    </div>
                                    <div className="flex items-center justify-between pt-2">
                                        <span className="text-sm font-medium text-muted-foreground">Total Refunds</span>
                                        <span className="font-bold text-red-500">-{formatCurrency(450)}</span>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </ScrollArea>
    );
}
