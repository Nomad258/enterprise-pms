import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
    User as UserIcon,
    Mail,
    Phone,
    MapPin,
    CreditCard,
    History,
    FileText,
    Settings,
    ChevronLeft,
    Edit,
    Tag
} from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { GuestStats } from "@/components/guests/guest-stats";
import { mockGuest, mockGuestStays, mockGuestInvoices } from "@/lib/mock-guest-data";
import { formatCurrency, formatDate } from "@/lib/utils";

export function GuestProfilePage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState("stays");

    // In a real app, fetch guest by ID. Using mockGuest for now.
    const guest = mockGuest;

    return (
        <ScrollArea className="h-full">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex items-center gap-4 mb-4">
                    <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
                        <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <h2 className="text-3xl font-bold tracking-tight">Guest Profile</h2>
                </div>

                <div className="grid gap-4 md:grid-cols-7 lg:grid-cols-7">
                    {/* Sidebar Info */}
                    <Card className="col-span-2 h-fit">
                        <CardContent className="pt-6">
                            <div className="flex flex-col items-center text-center">
                                <Avatar className="h-24 w-24 mb-4">
                                    <AvatarImage src="" />
                                    <AvatarFallback className="text-2xl">{guest.firstName[0]}{guest.lastName[0]}</AvatarFallback>
                                </Avatar>
                                <h3 className="text-xl font-bold">{guest.firstName} {guest.lastName}</h3>
                                <p className="text-sm text-muted-foreground mb-4">Guest since {new Date(guest.createdAt).getFullYear()}</p>

                                <div className="flex flex-wrap gap-2 justify-center mb-6">
                                    {guest.tags.map((tag: string) => (
                                        <Badge key={tag} variant="secondary" className="px-2 py-0.5">
                                            <Tag className="mr-1 h-3 w-3" /> {tag}
                                        </Badge>
                                    ))}
                                </div>

                                <div className="w-full space-y-4 text-left">
                                    <Separator />
                                    <div className="flex items-center gap-3">
                                        <Mail className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{guest.email}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <Phone className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">{guest.phone}</span>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                                        <span className="text-sm">
                                            {guest.address.line1}<br />
                                            {guest.address.city}, {guest.address.state} {guest.address.zipCode}<br />
                                            {guest.address.country}
                                        </span>
                                    </div>
                                    <Separator />
                                    <div className="flex items-center gap-3">
                                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                                        <span className="text-sm">
                                            {guest.identificationType}: •••• {guest.identificationNumber.slice(-4)}
                                        </span>
                                    </div>
                                </div>

                                <Button className="w-full mt-6" variant="outline">
                                    <Edit className="mr-2 h-4 w-4" /> Edit Profile
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Main Content */}
                    <div className="col-span-5 space-y-4">
                        <GuestStats stats={guest.stats} />

                        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                            <TabsList>
                                <TabsTrigger value="stays">Stay History ({guest.stats.totalStays})</TabsTrigger>
                                <TabsTrigger value="invoices">Invoices</TabsTrigger>
                                <TabsTrigger value="preferences">Preferences</TabsTrigger>
                                <TabsTrigger value="notes">Notes</TabsTrigger>
                            </TabsList>

                            <TabsContent value="stays">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Stay History</CardTitle>
                                        <CardDescription>Past and upcoming reservations.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Dates</TableHead>
                                                    <TableHead>Room</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead className="text-right">Total</TableHead>
                                                    <TableHead className="w-[100px]"></TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {mockGuestStays.map((stay) => (
                                                    <TableRow key={stay.bookingId}>
                                                        <TableCell>
                                                            <div className="flex flex-col">
                                                                <span className="font-medium">{formatDate(stay.checkIn)}</span>
                                                                <span className="text-xs text-muted-foreground">to {formatDate(stay.checkOut)}</span>
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            {stay.roomNumber} <span className="text-muted-foreground">({stay.roomType})</span>
                                                        </TableCell>
                                                        <TableCell>
                                                            <Badge variant="outline">{stay.status}</Badge>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            {formatCurrency(stay.totalSpent)}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Button variant="ghost" size="sm">View</Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="invoices">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Invoices</CardTitle>
                                        <CardDescription>Billing history for this guest.</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <Table>
                                            <TableHeader>
                                                <TableRow>
                                                    <TableHead>Invoice #</TableHead>
                                                    <TableHead>Date</TableHead>
                                                    <TableHead>Status</TableHead>
                                                    <TableHead className="text-right">Amount</TableHead>
                                                    <TableHead className="w-[100px]"></TableHead>
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {mockGuestInvoices.map((inv) => (
                                                    <TableRow key={inv.id}>
                                                        <TableCell className="font-medium">{inv.number}</TableCell>
                                                        <TableCell>{formatDate(inv.date)}</TableCell>
                                                        <TableCell>
                                                            <Badge className="bg-green-500 hover:bg-green-600">{inv.status}</Badge>
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            {formatCurrency(inv.amount)}
                                                        </TableCell>
                                                        <TableCell>
                                                            <Button variant="ghost" size="sm">Download</Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="preferences">
                                <Card>
                                    <CardHeader>
                                        <CardTitle>Guest Preferences</CardTitle>
                                        <CardDescription>Customize the guest experience.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="grid gap-4 md:grid-cols-2">
                                            <div className="space-y-1">
                                                <h4 className="font-medium">Room Preferences</h4>
                                                <p className="text-sm text-muted-foreground">High floor, Quiet room, King bed</p>
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="font-medium">Dietary Restrictions</h4>
                                                <div className="flex gap-2">
                                                    {guest.preferences.dietary.map((d: string) => (
                                                        <Badge key={d} variant="outline">{d}</Badge>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <Separator />
                                        <div className="space-y-1">
                                            <h4 className="font-medium">Special Requests</h4>
                                            <p className="text-sm text-muted-foreground">{guest.preferences.specialRequests}</p>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </ScrollArea>
    );
}
