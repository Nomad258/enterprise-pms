import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type { Booking } from './use-bookings';
import type { Property } from './use-properties';

export interface DashboardStats {
    totalProperties: number;
    totalBookings: number;
    occupancyRate: number;
    revenue: {
        total: number;
        collected: number;
        pending: number;
    };
    bookingsByStatus: Record<string, number>;
    recentBookings: Booking[];
    todayArrivals: number;
    todayDepartures: number;
    properties: Property[];
}

function computeDashboardStats(
    bookings: Booking[],
    properties: Property[],
): DashboardStats {
    const today = new Date().toISOString().split('T')[0];

    const bookingsByStatus: Record<string, number> = {};
    let totalRevenue = 0;
    let totalCollected = 0;
    let todayArrivals = 0;
    let todayDepartures = 0;

    for (const b of bookings) {
        bookingsByStatus[b.status] = (bookingsByStatus[b.status] || 0) + 1;
        totalRevenue += Number(b.totalAmount) || 0;
        totalCollected += Number(b.amountPaid) || 0;

        if (b.checkIn?.startsWith(today)) todayArrivals++;
        if (b.checkOut?.startsWith(today)) todayDepartures++;
    }

    const activeBookings = bookings.filter(
        (b) => b.status === 'confirmed' || b.status === 'checked_in',
    ).length;

    const totalUnits = properties.reduce(
        (sum, p) => sum + (p.units?.length || 0),
        0,
    );

    const occupancyRate = totalUnits > 0 ? Math.round((activeBookings / totalUnits) * 100) : 0;

    return {
        totalProperties: properties.length,
        totalBookings: bookings.length,
        occupancyRate,
        revenue: {
            total: totalRevenue,
            collected: totalCollected,
            pending: totalRevenue - totalCollected,
        },
        bookingsByStatus,
        recentBookings: bookings
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 5),
        todayArrivals,
        todayDepartures,
        properties,
    };
}

export function useDashboardStats() {
    return useQuery<DashboardStats>({
        queryKey: ['dashboard'],
        queryFn: async () => {
            const [bookings, properties] = await Promise.all([
                api.get<Booking[]>('/bookings'),
                api.get<Property[]>('/properties'),
            ]);
            return computeDashboardStats(bookings, properties);
        },
        refetchInterval: 30000, // Refresh every 30 seconds
    });
}
