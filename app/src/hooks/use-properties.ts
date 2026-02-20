import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';

// Types
export interface Property {
    id: string;
    tenantId: string;
    name: string;
    code: string;
    description?: string;
    propertyType: string;
    addressLine1?: string;
    city?: string;
    stateProvince?: string;
    postalCode?: string;
    countryCode?: string;
    status: string;
    checkinTime?: string;
    checkoutTime?: string;
    createdAt: string;
    updatedAt: string;
    buildings?: Array<{ id: string; name: string; code: string }>;
    units?: Array<{ id: string; status: string; housekeepingStatus: string }>;
}

export interface CreatePropertyInput {
    name: string;
    code: string;
    propertyType: string;
    description?: string;
    addressLine1?: string;
    city?: string;
    stateProvince?: string;
    postalCode?: string;
    countryCode?: string;
    tenantId: string;
}

// Queries
export function useProperties(tenantId?: string) {
    return useQuery<Property[]>({
        queryKey: ['properties', tenantId],
        queryFn: () => api.get<Property[]>(tenantId ? `/properties?tenantId=${tenantId}` : '/properties'),
    });
}

export function useProperty(id?: string) {
    return useQuery<Property>({
        queryKey: ['property', id],
        queryFn: () => api.get<Property>(`/properties/${id}`),
        enabled: !!id,
    });
}

// Mutations
export function useCreateProperty() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (data: CreatePropertyInput) => api.post<Property>('/properties', data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
    });
}

export function useUpdateProperty() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, data }: { id: string; data: Partial<CreatePropertyInput> }) =>
            api.put<Property>(`/properties/${id}`, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
    });
}

export function useDeleteProperty() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id: string) => api.delete(`/properties/${id}`),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['properties'] });
        },
    });
}
