import { apiClient } from '@/lib/api/client';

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

export interface CreateGuestRequest {
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  nationality?: string;
  documentType?: string;
  documentNumber?: string;
  guestType?: string;
  isVip?: boolean;
  isBlacklisted?: boolean;
  notes?: string;
}

export interface GuestFilters {
  search?: string;
  guestType?: string;
  isVip?: boolean;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const guestsService = {
  async getAll(filters?: GuestFilters): Promise<PaginatedResponse<Guest>> {
    return apiClient.get<PaginatedResponse<Guest>>('/guests', filters);
  },

  async getById(id: string): Promise<Guest> {
    return apiClient.get<Guest>(`/guests/${id}`);
  },

  async create(data: CreateGuestRequest): Promise<Guest> {
    return apiClient.post<Guest>('/guests', data);
  },

  async update(id: string, data: Partial<CreateGuestRequest>): Promise<Guest> {
    return apiClient.put<Guest>(`/guests/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/guests/${id}`);
  },
};
