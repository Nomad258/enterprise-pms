import { apiClient } from '@/lib/api/client';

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
  property?: any;
  units?: any[];
  ratePlan?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  propertyId: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  status?: string;
  source?: string;
  ratePlanId?: string;
  totalAmount: number;
  amountPaid?: number;
  balanceDue?: number;
  adultCount: number;
  childCount?: number;
  unitIds: string[];
}

export interface BookingFilters {
  status?: string;
  propertyId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export const bookingsService = {
  async getAll(filters?: BookingFilters): Promise<Booking[]> {
    return apiClient.get<Booking[]>('/bookings', filters);
  },

  async getById(id: string): Promise<Booking> {
    return apiClient.get<Booking>(`/bookings/${id}`);
  },

  async create(data: CreateBookingRequest): Promise<Booking> {
    return apiClient.post<Booking>('/bookings', data);
  },

  async update(id: string, data: Partial<CreateBookingRequest>): Promise<Booking> {
    return apiClient.put<Booking>(`/bookings/${id}`, data);
  },

  async delete(id: string): Promise<void> {
    return apiClient.delete(`/bookings/${id}`);
  },

  async checkIn(id: string): Promise<Booking> {
    return apiClient.post<Booking>(`/bookings/${id}/checkin`);
  },

  async checkOut(id: string): Promise<Booking> {
    return apiClient.post<Booking>(`/bookings/${id}/checkout`);
  },

  async cancel(id: string): Promise<Booking> {
    return apiClient.post<Booking>(`/bookings/${id}/cancel`);
  },
};
