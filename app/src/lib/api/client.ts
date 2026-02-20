import axios, { AxiosInstance, AxiosError } from 'axios';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor - add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<any>) => {
        if (error.response) {
          const { status, data } = error.response;

          // Handle 401 Unauthorized
          if (status === 401) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('user');
            window.location.href = '/login';
            toast.error('Session expired. Please login again.');
            return Promise.reject(error);
          }

          // Handle other errors
          const errorMessage = data?.error?.message || data?.message || 'An error occurred';
          toast.error(errorMessage);
        } else if (error.request) {
          toast.error('Network error. Please check your connection.');
        }

        return Promise.reject(error);
      }
    );
  }

  public get<T = any>(url: string, params?: any): Promise<T> {
    return this.client.get(url, { params }).then((res) => res.data);
  }

  public post<T = any>(url: string, data?: any): Promise<T> {
    return this.client.post(url, data).then((res) => res.data);
  }

  public put<T = any>(url: string, data?: any): Promise<T> {
    return this.client.put(url, data).then((res) => res.data);
  }

  public delete<T = any>(url: string): Promise<T> {
    return this.client.delete(url).then((res) => res.data);
  }
}

export const apiClient = new ApiClient();
