import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Globe, RefreshCw, AlertCircle } from "lucide-react";
import { format } from "date-fns";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { ChannelMapping } from "@/components/channel-manager/channel-mapping";
import { SyncTimeline } from "@/components/channel-manager/sync-timeline";
import { mockChannels, mockRoomMappings, mockSyncEvents } from "@/lib/mock-channel-data";

export function ChannelManagerPage() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState("overview");
    const [selectedChannel, setSelectedChannel] = useState("booking_com");

    return (
        <ScrollArea className="h-full">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex flex-col md:flex-row items-center justify-between space-y-2 md:space-y-0">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">{t('nav.channels')}</h2>
                        <p className="text-muted-foreground">Monitor and manage OTA connections.</p>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Sync All
                        </Button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {mockChannels.map((channel) => (
                        <Card key={channel.id} className={selectedChannel === channel.id ? "border-primary" : ""}>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">{channel.name}</CardTitle>
                                <Globe className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center justify-between mt-2">
                                    <Badge variant={channel.status === 'connected' ? 'default' : 'destructive'}>
                                        {channel.status}
                                    </Badge>
                                    <span className="text-xs text-muted-foreground">
                                        {channel.lastSync ? format(new Date(channel.lastSync), "HH:mm") : 'Never'}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="mapping">Mapping</TabsTrigger>
                        <TabsTrigger value="logs">Sync Logs</TabsTrigger>
                        <TabsTrigger value="settings">Configuration</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertTitle>System Status</AlertTitle>
                            <AlertDescription>
                                All active channels are syncing correctly. Next scheduled sync in 5 minutes.
                            </AlertDescription>
                        </Alert>

                        <div className="grid gap-4 md:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Recent Activity</CardTitle>
                                    <CardDescription>Latest inventory and rate updates.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <SyncTimeline events={mockSyncEvents} />
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle>Rate Parity Check</CardTitle>
                                    <CardDescription>Comparison of rates across channels.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center border-b pb-2">
                                            <span className="font-medium">Standard King</span>
                                            <span className="text-sm text-green-600">Parity OK</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span>Direct</span>
                                            <span className="font-bold">$200</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span>Booking.com</span>
                                            <span>$200</span>
                                        </div>
                                        <div className="flex justify-between text-sm">
                                            <span>Airbnb</span>
                                            <span>$200</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="mapping" className="space-y-4">
                        <div className="flex items-center gap-4 mb-4">
                            <Select value={selectedChannel} onValueChange={setSelectedChannel}>
                                <SelectTrigger className="w-[200px]">
                                    <SelectValue placeholder="Select Channel" />
                                </SelectTrigger>
                                <SelectContent>
                                    {mockChannels.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                </SelectContent>
                            </Select>
                        </div>
                        <Card>
                            <CardHeader>
                                <CardTitle>Room Mapping: {mockChannels.find(c => c.id === selectedChannel)?.name}</CardTitle>
                                <CardDescription>Map your PMS room types to channel room codes.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <ChannelMapping mappings={mockRoomMappings} />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="logs" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Detailed Sync Logs</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <SyncTimeline events={[...mockSyncEvents, ...mockSyncEvents]} />
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="settings" className="space-y-4">
                        <Card>
                            <CardHeader>
                                <CardTitle>Channel Configuration</CardTitle>
                                <CardDescription>Manage credentials and sync settings.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">Select a channel to configure API keys and webhooks.</p>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </div>
        </ScrollArea>
    );
}
