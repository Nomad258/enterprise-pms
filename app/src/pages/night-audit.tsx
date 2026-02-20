import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Moon, History, AlertTriangle } from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { NightAuditWizard } from "@/components/audit/night-audit-wizard";
import { mockAuditChecklist, mockAuditSummary } from "@/lib/mock-audit-data";
import { mockNightAuditHistory } from "@/lib/mock-reports-data";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";

export function NightAuditPage() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState("audit");

    return (
        <ScrollArea className="h-full">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">{t('nav.nightAudit')}</h2>
                        <p className="text-muted-foreground">End of day processing and reporting.</p>
                    </div>
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="audit">
                            <Moon className="mr-2 h-4 w-4" />
                            Current Audit
                        </TabsTrigger>
                        <TabsTrigger value="history">
                            <History className="mr-2 h-4 w-4" />
                            Audit History
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="audit" className="space-y-4">
                        <Alert variant="default" className="bg-orange-50/50 border-orange-200 text-orange-800">
                            <AlertTriangle className="h-4 w-4 text-orange-600" />
                            <AlertTitle>Important</AlertTitle>
                            <AlertDescription>
                                Checking out all due-out guests and resolving discrepancies before starting the night audit is recommended.
                            </AlertDescription>
                        </Alert>

                        <Card>
                            <CardHeader>
                                <CardTitle>End of Day Process</CardTitle>
                                <CardDescription>
                                    Run the night audit to post room charges, taxes, and advance the business date.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <NightAuditWizard
                                    steps={mockAuditChecklist.map(s => ({ ...s, status: s.status as any }))}
                                    summary={mockAuditSummary}
                                    onComplete={() => console.log("Audit Completed")}
                                />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="history" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Audit Logs</CardTitle>
                                <CardDescription>Historical record of nightly closures.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="rounded-md border">
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>Audit Date</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="text-right">Rooms Sold</TableHead>
                                                <TableHead className="text-right">Total Revenue</TableHead>
                                                <TableHead className="text-right">Completed By</TableHead>
                                                <TableHead className="text-right">Completed At</TableHead>
                                                <TableHead className="w-[100px]"></TableHead>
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
                                                    <TableCell className="text-right">{formatCurrency(entry.totalRevenue)}</TableCell>
                                                    <TableCell className="text-right">{entry.completedBy}</TableCell>
                                                    <TableCell className="text-right">{entry.completedAt ? format(new Date(entry.completedAt), "p") : '-'}</TableCell>
                                                    <TableCell>
                                                        <Button variant="ghost" size="sm">View Report</Button>
                                                    </TableCell>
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
