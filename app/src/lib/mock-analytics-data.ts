import type { RevenueMetrics } from "@/types";

export const getMockRevenueMetrics = (period: string): RevenueMetrics => {
    return {
        period,
        occupancyRate: 78.5,
        adr: 245.00,
        revpar: 192.33,
        trevpar: 285.50,
        goppar: 145.20,
        roomRevenue: 125000,
        fbRevenue: 45000,
        otherRevenue: 15000,
        totalRevenue: 185000,
        expenses: 85000,
        grossProfit: 100000,
    };
};

export const mockRevenueSourceData = [
    { name: "OTA (Expedia)", value: 45000, color: "#3b82f6" },
    { name: "OTA (Booking.com)", value: 38000, color: "#2563eb" },
    { name: "Direct Website", value: 65000, color: "#10b981" },
    { name: "Corporate", value: 25000, color: "#f59e0b" },
    { name: "Walk-in", value: 12000, color: "#6366f1" },
];

export const mockBookingPaceData = [
    { date: "2024-01-01", currentYear: 15000, lastYear: 12000 },
    { date: "2024-02-01", currentYear: 18000, lastYear: 15000 },
    { date: "2024-03-01", currentYear: 22000, lastYear: 18000 },
    { date: "2024-04-01", currentYear: 25000, lastYear: 20000 },
    { date: "2024-05-01", currentYear: 28000, lastYear: 24000 },
    { date: "2024-06-01", currentYear: 32000, lastYear: 28000 },
];
