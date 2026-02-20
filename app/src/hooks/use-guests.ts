import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
export interface Guest {
    id: string;
    tenantId: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    nationality?: string;
    documentType?: string;
    documentNumber?: string;
    guestType: string;
    isVip: boolean;
    isBlacklisted: boolean;
    totalStays: number;
    totalNights: number;
    totalRevenue: number;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface GuestListResponse {
    data: Guest[];
    total: number;
    page: number;
    limit: number;
}

export interface CreateGuestInput {
    tenantId: string;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    nationality?: string;
    guestType?: string;
}

// Queries
export function useGuests(params?: {
    skip?: number;
    take?: number;
    search?: string;
    guestType?: string;
    tenantId?: string;
}) {
    const searchParams = new URLSearchParams();
    if (params?.skip) searchParams.set('skip', String(params.skip));
    if (params?.take) searchParams.set('take', String(params.take));
    if (params?.search) searchParams.set('search', params.search);
    if (params?.guestType) searchParams.set('guestType', params.guestType);
    if (params?.tenantId) searchParams.set('tenantId', params.tenantId);

    const qs = searchParams.toString();

    return useQuery<GuestListResponse>({
        queryKey: ['guests', params],
        queryFn: () => api.get<GuestListResponse>(`/guests${qs ? `?${qs}` : ''}`),
    });
}

export function useGuest(id?: string) {
    return useQuery<Guest>({
        queryKey: ['guest', id],
        queryFn: () => api.get<Guest>(`/guests/${id}`),
        enabled: !!id,
    });
}

// Mutations
export function useCreateGuest() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreateGuestInput) => api.post<Guest>('/guests', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['guests'] });
        },
    });
}

export function useUpdateGuest() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<CreateGuestInput> }) =>
            api.put<Guest>(`/guests/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['guests'] });
        },
    });
}

export function useDeleteGuest() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => api.delete(`/guests/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['guests'] });
        },
    });
}
