import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Circle, Globe, CreditCard, Lock, Mail } from "lucide-react";

const integrations = [
    {
        id: "stripe",
        name: "Stripe",
        description: "Payment processing for credit cards and bank transfers.",
        icon: CreditCard,
        status: "connected",
        color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
    },
    {
        id: "booking",
        name: "Booking.com",
        description: "Sync rates and availability with Booking.com.",
        icon: Globe,
        status: "connected",
        color: "bg-blue-900 text-white dark:bg-blue-950 dark:text-blue-200",
    },
    {
        id: "airbnb",
        name: "Airbnb",
        description: "Sync rates and availability with Airbnb.",
        icon: Globe,
        status: "disconnected",
        color: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
    },
    {
        id: "sendgrid",
        name: "SendGrid",
        description: "Email delivery service for transactional emails.",
        icon: Mail,
        status: "connected",
        color: "bg-blue-50 text-blue-500 dark:bg-blue-950/50 dark:text-blue-300",
    },
    {
        id: "keycard",
        name: "Salto Keys",
        description: "Integration with Salto door lock systems.",
        icon: Lock,
        status: "disconnected",
        color: "bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400",
    },
];

export function IntegrationsSettings() {
    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-lg font-medium">Integrations</h3>
                <p className="text-sm text-muted-foreground">
                    Connect your PMS with third-party services and tools.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {integrations.map((item) => (
                    <div key={item.id} className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 flex flex-col justify-between h-full">
                        <div className="space-y-4">
                            <div className="flex items-start justify-between">
                                <div className={`p-2 rounded-lg ${item.color}`}>
                                    <item.icon className="h-6 w-6" />
                                </div>
                                <Badge variant={item.status === "connected" ? "default" : "outline"} className={item.status === "connected" ? "bg-green-500 hover:bg-green-600" : ""}>
                                    {item.status === "connected" ? "Active" : "Inactive"}
                                </Badge>
                            </div>
                            <div>
                                <h4 className="font-semibold">{item.name}</h4>
                                <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                            </div>
                        </div>
                        <div className="mt-6 pt-4 border-t flex items-center justify-between">
                            <span className="text-xs text-muted-foreground font-medium">Sync: {item.status === "connected" ? "On" : "Off"}</span>
                            <Switch checked={item.status === "connected"} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
