import { apiClient } from '@/lib/api/client';

export interface Property {
  id: string;
  tenantId: string;
  name: string;
  code?: string;
  description?: string;
  propertyType: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince?: string;
  postalCode?: string;
  countryCode: string;
  checkinTime?: string;
  checkoutTime?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  buildings?: any[];
  units?: any[];
}

export interface CreatePropertyRequest {
  name: string;
  code?: string;
  description?: string;
  propertyType: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  stateProvince?: string;
  postalCode?: string;
  countryCode: string;
  checkinTime?: string;
  checkoutTime?: string;
}

export const propertiesService = {
  async getAll(): Promise<Property[]> {
    return apiClient.get<Property[]>('/properties');
  },

  async getById(id: string): Promise<Property> {
    return apiClient.get<Property>(`/properties/${id}`);
  },

  async create(data: CreatePropertyRequest): Promise<Property> {
    return apiClient.post<Property>('/properties', data);
  },

  async update(id: string, data: Partial<CreatePropertyRequest>): Promise<Property> {
    return apiClient.put<Property>(`/properties/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/properties/${id}`);
  },
};
