import { Button } from "@/components/ui/button";
import { Plus, LogIn, LogOut, Brush, AlertCircle, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export function QuickActions() {
    const navigate = useNavigate();

    const actions = [
        {
            label: "New Booking",
            icon: Plus,
            onClick: () => navigate("/bookings/new"),
            variant: "default" as const,
            className: "gradient-primary",
        },
        {
            label: "Check In",
            icon: LogIn,
            onClick: () => navigate("/bookings?status=confirmed"),
            variant: "outline" as const,
        },
        {
            label: "Check Out",
            icon: LogOut,
            onClick: () => navigate("/bookings?status=checked_in"),
            variant: "outline" as const,
        },
        {
            label: "Housekeeping",
            icon: Brush,
            onClick: () => navigate("/operations/housekeeping"),
            variant: "outline" as const,
        },
        {
            label: "Availability",
            icon: Calendar,
            onClick: () => navigate("/bookings/calendar"),
            variant: "outline" as const,
        },
        {
            label: "Report Issue",
            icon: AlertCircle,
            onClick: () => navigate("/operations/maintenance"),
            variant: "outline" as const,
            className: "text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200",
        },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                {actions.map((action) => (
                    <Button
                        key={action.label}
                        variant={action.variant}
                        className={`h-auto py-3 flex flex-col gap-2 ${action.className || ""}`}
                        onClick={action.onClick}
                    >
                        <action.icon className="h-5 w-5" />
                        <span className="text-xs">{action.label}</span>
                    </Button>
                ))}
            </CardContent>
        </Card>
    );
}
