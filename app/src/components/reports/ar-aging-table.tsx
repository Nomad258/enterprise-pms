import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ARAgingEntry } from "@/types";

interface ARAgingTableProps {
    data: ARAgingEntry[];
}

export function ARAgingTable({ data }: ARAgingTableProps) {
    return (
        <div className="rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Guest/Company</TableHead>
                        <TableHead>Invoice #</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Aging</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Balance Due</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {data.map((entry) => (
                        <TableRow key={entry.invoiceNumber}>
                            <TableCell className="font-medium">{entry.guestName}</TableCell>
                            <TableCell>{entry.invoiceNumber}</TableCell>
                            <TableCell>{formatDate(entry.dueDate)}</TableCell>
                            <TableCell>
                                <Badge variant="outline">{entry.aging} days</Badge>
                            </TableCell>
                            <TableCell>
                                <Badge
                                    className={
                                        entry.status === "critical"
                                            ? "bg-red-500 hover:bg-red-600"
                                            : entry.status === "overdue"
                                                ? "bg-orange-500 hover:bg-orange-600"
                                                : "bg-green-500 hover:bg-green-600"
                                    }
                                >
                                    {entry.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right font-bold text-red-500">
                                {formatCurrency(entry.balanceDue)}
                            </TableCell>
                        </TableRow>
                    ))}
                    {data.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={6} className="h-24 text-center">
                                No aging receivables found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
