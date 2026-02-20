import { ScrollArea } from "@/components/ui/scroll-area";
import { CheckCircle2, XCircle, RefreshCw, Calendar, DollarSign } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Badge } from "@/components/ui/badge";

interface SyncEvent {
    id: number;
    type: string;
    channel: string;
    status: string;
    details: string;
    timestamp: string;
}

interface TimelineProps {
    events: SyncEvent[];
}

export function SyncTimeline({ events }: TimelineProps) {
    const getIcon = (type: string) => {
        switch (type) {
            case 'inventory': return RefreshCw;
            case 'rate': return DollarSign;
            case 'reservation': return Calendar;
            default: return RefreshCw;
        }
    };

    return (
        <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-6">
                {events.map((event) => {
                    const Icon = getIcon(event.type);
                    return (
                        <div key={event.id} className="flex gap-4">
                            <div className={`mt-1 flex h-8 w-8 items-center justify-center rounded-full border ${event.status === 'success' ? 'bg-green-50 border-green-200 text-green-600' : 'bg-red-50 border-red-200 text-red-600'
                                }`}>
                                <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                    <p className="text-sm font-medium">{event.details}</p>
                                    <span className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="text-xs">{event.channel}</Badge>
                                    <span className="text-xs text-muted-foreground capitalize">{event.type} Sync</span>
                                    {event.status === 'failed' && (
                                        <span className="text-xs text-red-500 font-medium">Failed</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </ScrollArea>
    );
}
