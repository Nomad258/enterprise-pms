import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
export interface Booking {
    id: string;
    tenantId: string;
    propertyId: string;
    confirmationNumber: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    status: string;
    source: string;
    totalAmount: number;
    amountPaid: number;
    balanceDue: number;
    adultCount: number;
    childCount: number;
    ratePlanId?: string;
    createdAt: string;
    updatedAt: string;
    property?: { id: string; name: string; code: string };
    tenant?: { id: string; name: string };
    ratePlan?: { id: string; name: string; code: string };
}

export interface CreateBookingInput {
    tenantId: string;
    propertyId: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    status?: string;
    source?: string;
    totalAmount: number;
    adultCount: number;
    childCount?: number;
    ratePlanId?: string;
}

// Queries
export function useBookings() {
    return useQuery<Booking[]>({
        queryKey: ['bookings'],
        queryFn: () => api.get<Booking[]>('/bookings'),
    });
}

export function useBooking(id?: string) {
    return useQuery<Booking>({
        queryKey: ['booking', id],
        queryFn: () => api.get<Booking>(`/bookings/${id}`),
        enabled: !!id,
    });
}

// Mutations
export function useCreateBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateBookingInput) => api.post<Booking>('/bookings', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bookings'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useUpdateBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<CreateBookingInput> }) =>
            api.put<Booking>(`/bookings/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bookings'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}

export function useDeleteBooking() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => api.delete(`/bookings/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['bookings'] });
            queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
    });
}
