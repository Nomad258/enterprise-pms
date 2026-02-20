const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface ApiRequestOptions extends Omit<RequestInit, 'body'> {
    body?: unknown;
}

export class ApiError extends Error {
    statusCode: number;
    details?: unknown;

    constructor(statusCode: number, message: string, details?: unknown) {
        super(message);
        this.name = 'ApiError';
        this.statusCode = statusCode;
        this.details = details;
    }
}

function getAuthToken(): string | null {
    try {
        const stored = localStorage.getItem('auth-storage');
        if (!stored) return null;
        const parsed = JSON.parse(stored);
        return parsed?.state?.token || null;
    } catch {
        return null;
    }
}

export async function apiFetch<T>(
    endpoint: string,
    options: ApiRequestOptions = {},
): Promise<T> {
    const { body, headers: customHeaders, ...rest } = options;

    const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...customHeaders,
    };

    const token = getAuthToken();
    if (token) {
        (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
        ...rest,
        headers,
    };

    if (body !== undefined) {
        config.body = JSON.stringify(body);
    }

    const url = `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    const response = await fetch(url, config);

    if (!response.ok) {
        if (response.status === 401) {
            localStorage.removeItem('auth-storage');
            window.location.href = '/login';
            throw new ApiError(401, 'Session expired. Please login again.');
        }

        let errorMessage = `API Error: ${response.statusText}`;
        let errorDetails: unknown;
        try {
            const errorBody = await response.json();
            errorMessage = errorBody.message || errorMessage;
            errorDetails = errorBody;
        } catch {
            // Response body is not JSON
        }

        throw new ApiError(response.status, errorMessage, errorDetails);
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}

export const api = {
    get: <T>(endpoint: string, options?: ApiRequestOptions) =>
        apiFetch<T>(endpoint, { ...options, method: 'GET' }),

    post: <T>(endpoint: string, body?: unknown, options?: ApiRequestOptions) =>
        apiFetch<T>(endpoint, { ...options, method: 'POST', body }),

    put: <T>(endpoint: string, body?: unknown, options?: ApiRequestOptions) =>
        apiFetch<T>(endpoint, { ...options, method: 'PUT', body }),

    patch: <T>(endpoint: string, body?: unknown, options?: ApiRequestOptions) =>
        apiFetch<T>(endpoint, { ...options, method: 'PATCH', body }),

    delete: <T>(endpoint: string, options?: ApiRequestOptions) =>
        apiFetch<T>(endpoint, { ...options, method: 'DELETE' }),
};
