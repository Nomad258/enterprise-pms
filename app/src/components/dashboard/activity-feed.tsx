import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";

const mockActivities = [
    {
        id: 1,
        user: { name: "Sarah J.", initials: "SJ", avatar: "" },
        action: "checked in",
        target: "John Smith (Room 305)",
        time: "2024-01-15T14:30:00Z",
    },
    {
        id: 2,
        user: { name: "Mike R.", initials: "MR", avatar: "" },
        action: "created booking",
        target: "#DTH-2024-0006",
        time: "2024-01-15T13:45:00Z",
    },
    {
        id: 3,
        user: { name: "System", initials: "SYS", avatar: "" },
        action: "received payment",
        target: "$450.00 from Jane Doe",
        time: "2024-01-15T12:00:00Z",
    },
    {
        id: 4,
        user: { name: "Housekeeping", initials: "HK", avatar: "" },
        action: "marked clean",
        target: "Room 102",
        time: "2024-01-15T11:20:00Z",
    },
    {
        id: 5,
        user: { name: "Sarah J.", initials: "SJ", avatar: "" },
        action: "checked out",
        target: "Robert Brown",
        time: "2024-01-15T10:15:00Z",
    },
];

export function ActivityFeed() {
    return (
        <Card className="col-span-1">
            <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[300px] pr-4">
                    <div className="space-y-4">
                        {mockActivities.map((activity) => (
                            <div key={activity.id} className="flex items-start gap-4 text-sm">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={activity.user.avatar} />
                                    <AvatarFallback>{activity.user.initials}</AvatarFallback>
                                </Avatar>
                                <div className="grid gap-1">
                                    <p className="text-sm font-medium leading-none">
                                        <span className="font-semibold">{activity.user.name}</span>{" "}
                                        <span className="text-muted-foreground">{activity.action}</span>{" "}
                                        <span className="font-medium">{activity.target}</span>
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(activity.time), { addSuffix: true })}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}
