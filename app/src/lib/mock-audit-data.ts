export const mockAuditChecklist = [
    { id: "step_1", label: "Check Pending Departures", status: "pending", description: "Verify all due-out guests have checked out." },
    { id: "step_2", label: "Check Pending Arrivals", status: "pending", description: "Verify all due-in guests have checked in or cancel no-shows." },
    { id: "step_3", label: "Review Open Folios", status: "pending", description: "Ensure all charges are posted to active folios." },
    { id: "step_4", label: "Post Room & Tax", status: "pending", description: "System will post nightly room charges and taxes." },
    { id: "step_5", label: "Backup Database", status: "pending", description: "Create a snapshot of the current business day data." },
    { id: "step_6", label: "Print Reports", status: "pending", description: "Generate daily closing reports." },
    { id: "step_7", label: "Roll Business Date", status: "pending", description: "Advance system date to next business day." },
];

export const mockAuditSummary = {
    date: "2024-01-08",
    roomsClean: 45,
    roomsDirty: 5,
    arrivalsProcessed: 12,
    departuresProcessed: 10,
    noShows: 1,
    roomRevenue: 22500,
    taxPosted: 2250,
    totalPosted: 24750,
};
