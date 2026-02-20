import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";

interface RevenueReportData {
    date: string;
    roomRevenue: number;
    fbRevenue: number;
    otherRevenue: number;
    totalRevenue: number;
}

interface RevenueReportTableProps {
    data: RevenueReportData[];
}

export function RevenueReportTable({ data }: RevenueReportTableProps) {
    const totals = data.reduce(
        (acc, curr) => ({
            roomRevenue: acc.roomRevenue + curr.roomRevenue,
            fbRevenue: acc.fbRevenue + curr.fbRevenue,
            otherRevenue: acc.otherRevenue + curr.otherRevenue,
            totalRevenue: acc.totalRevenue + curr.totalRevenue,
        }),
        { roomRevenue: 0, fbRevenue: 0, otherRevenue: 0, totalRevenue: 0 }
    );

    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Room Revenue</TableHead>
                        <TableHead className="text-right">F&B Revenue</TableHead>
                        <TableHead className="text-right">Other Revenue</TableHead>
                        <TableHead className="text-right font-bold">Total Revenue</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((entry) => (
                        <TableRow key={entry.date}>
                            <TableCell>{formatDate(entry.date)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(entry.roomRevenue)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(entry.fbRevenue)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(entry.otherRevenue)}</TableCell>
                            <TableCell className="text-right font-bold">{formatCurrency(entry.totalRevenue)}</TableCell>
                        </TableRow>
                    ))}
                    <TableRow className="bg-muted/50 font-bold">
                        <TableCell>TOTAL</TableCell>
                        <TableCell className="text-right">{formatCurrency(totals.roomRevenue)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(totals.fbRevenue)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(totals.otherRevenue)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(totals.totalRevenue)}</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    );
}
