import { Button } from "@/components/ui/button";
import { Check, Shield, Plus } from "lucide-react";

const roles = [
    {
        id: "admin",
        name: "Administrator",
        description: "Full access to all system features and settings.",
        permissions: ["all"],
        users: 2,
    },
    {
        id: "manager",
        name: "General Manager",
        description: "Manage operations, financials, and staff.",
        permissions: ["reservations", "finance", "reports", "staff"],
        users: 1,
    },
    {
        id: "front_desk",
        name: "Front Desk Agent",
        description: "Manage check-ins, check-outs, and guest requests.",
        permissions: ["reservations.read", "reservations.write", "guests"],
        users: 5,
    },
    {
        id: "housekeeping",
        name: "Housekeeping",
        description: "View and update room status.",
        permissions: ["housekeeping"],
        users: 8,
    },
];

export function RolesSettings() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium">Roles & Permissions</h3>
                    <p className="text-sm text-muted-foreground">
                        Define roles and assign permissions to control access.
                    </p>
                </div>
                <Button variant="outline">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Role
                </Button>
            </div>

            <div className="grid gap-4">
                {roles.map((role) => (
                    <div key={role.id} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors">
                        <div className="flex items-start gap-4">
                            <div className="mt-1 bg-primary/10 p-2 rounded-full">
                                <Shield className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <h4 className="font-semibold">{role.name}</h4>
                                <p className="text-sm text-muted-foreground">{role.description}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <span className="text-xs bg-secondary px-2 py-0.5 rounded-md text-secondary-foreground">{role.users} Users</span>
                                    <span className="text-xs text-muted-foreground">{role.permissions.length} permissions</span>
                                </div>
                            </div>
                        </div>
                        <Button variant="ghost" size="sm">Edit</Button>
                    </div>
                ))}
            </div>
        </div>
    );
}
