import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useUIStore } from "@/stores/ui-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FileText,
  Search,
  Plus,
  Filter,
  Eye,
  Download,
  DollarSign,
  Calendar,
  User,
} from "lucide-react";
import { formatDate, formatCurrency, getStatusColor } from "@/lib/utils";

// Mock invoices data
const mockInvoices = [
  {
    id: "1",
    invoiceNumber: "INV-2024-001",
    guestName: "John Smith",
    status: "paid",
    issueDate: "2024-01-10",
    dueDate: "2024-02-10",
    total: 875,
    amountPaid: 875,
    balanceDue: 0,
    currency: "USD",
  },
  {
    id: "2",
    invoiceNumber: "INV-2024-002",
    guestName: "Jane Doe",
    status: "paid",
    issueDate: "2024-01-12",
    dueDate: "2024-02-12",
    total: 1130,
    amountPaid: 1130,
    balanceDue: 0,
    currency: "USD",
  },
  {
    id: "3",
    invoiceNumber: "INV-2024-003",
    guestName: "Michael Johnson",
    status: "sent",
    issueDate: "2024-01-14",
    dueDate: "2024-02-14",
    total: 1640,
    amountPaid: 820,
    balanceDue: 820,
    currency: "USD",
  },
  {
    id: "4",
    invoiceNumber: "INV-2024-004",
    guestName: "Sarah Williams",
    status: "overdue",
    issueDate: "2023-12-15",
    dueDate: "2024-01-15",
    total: 1200,
    amountPaid: 0,
    balanceDue: 1200,
    currency: "USD",
  },
];

export function InvoicesPage() {
  const { setBreadcrumbs } = useUIStore();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  useEffect(() => {
    setBreadcrumbs([
      { title: t("nav.financial"), href: "/financial" },
      { title: t("invoices.title"), href: "/financial/invoices" },
    ]);
  }, [setBreadcrumbs, t]);

  const filteredInvoices = mockInvoices.filter((invoice) => {
    const matchesSearch =
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.guestName.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesTab = activeTab === "all" || invoice.status === activeTab;

    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-6 page-enter">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("invoices.title")}</h1>
          <p className="text-muted-foreground mt-1">
            {t("invoices.subtitle")}
          </p>
        </div>
        <Button className="gradient-primary hover:opacity-90 transition-all shadow-lg">
          <Plus className="mr-2 h-4 w-4" />
          {t("invoices.createInvoice")}
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("invoices.stats.totalOutstanding")}</p>
                <p className="text-2xl font-bold">$2,020</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("invoices.stats.overdue")}</p>
                <p className="text-2xl font-bold text-red-500">$1,200</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
                <Calendar className="h-5 w-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("invoices.stats.paidThisMonth")}</p>
                <p className="text-2xl font-bold text-emerald-500">$15,450</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <DollarSign className="h-5 w-5 text-emerald-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{t("invoices.stats.totalInvoices")}</p>
                <p className="text-2xl font-bold">48</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <FileText className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder={t("invoices.searchInvoices")}
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="mr-2 h-4 w-4" />
          {t("invoices.filters")}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">{t("invoices.tabs.all")}</TabsTrigger>
          <TabsTrigger value="draft">{t("invoices.tabs.draft")}</TabsTrigger>
          <TabsTrigger value="sent">{t("invoices.tabs.sent")}</TabsTrigger>
          <TabsTrigger value="paid">{t("invoices.tabs.paid")}</TabsTrigger>
          <TabsTrigger value="overdue">{t("invoices.tabs.overdue")}</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="mt-4">
          <Card>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("invoices.table.invoiceNumber")}</TableHead>
                  <TableHead>{t("invoices.table.guest")}</TableHead>
                  <TableHead>{t("invoices.table.issueDate")}</TableHead>
                  <TableHead>{t("invoices.table.dueDate")}</TableHead>
                  <TableHead>{t("invoices.table.status")}</TableHead>
                  <TableHead>{t("invoices.table.total")}</TableHead>
                  <TableHead>{t("invoices.table.balance")}</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        {invoice.guestName}
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(invoice.issueDate)}</TableCell>
                    <TableCell>{formatDate(invoice.dueDate)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(invoice.status)}>
                        {t(`status.${invoice.status}`)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {formatCurrency(invoice.total, invoice.currency)}
                    </TableCell>
                    <TableCell>
                      {invoice.balanceDue > 0 ? (
                        <span className="text-red-500">
                          {formatCurrency(invoice.balanceDue, invoice.currency)}
                        </span>
                      ) : (
                        <span className="text-emerald-500">{t("status.paid")}</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Download className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
