/**
 * 🌐 API Client
 *
 * Lightweight fetch wrapper for making HTTP requests.
 * Handles JSON automatically, provides clean error handling.
 *
 * Usage:
 *   const data = await api.get<User>('/users/1');
 *   const created = await api.post<User>('/users', { name: 'John' });
 */

// ============================================
// 📝 Types
// ============================================

export interface ApiConfig {
  baseUrl?: string;
  headers?: Record<string, string>;
  timeout?: number;
}

export interface ApiError extends Error {
  status: number;
  statusText: string;
  data?: unknown;
}

interface RequestOptions extends RequestInit {
  timeout?: number;
}

// ============================================
// 🔧 API Client Factory
// ============================================

/**
 * Create an API client with optional base configuration.
 *
 * @example
 * const api = createApiClient({ baseUrl: 'https://api.example.com' });
 * const users = await api.get<User[]>('/users');
 */
export function createApiClient(config: ApiConfig = {}) {
  const { baseUrl = '', headers: defaultHeaders = {}, timeout: defaultTimeout = 30000 } = config;

  async function request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { timeout = defaultTimeout, headers: customHeaders, ...fetchOptions } = options;

    const url = endpoint.startsWith('http') ? endpoint : `${baseUrl}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...defaultHeaders,
      ...(customHeaders as Record<string, string>),
    };

    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle non-OK responses
      if (!response.ok) {
        const error = new Error(`HTTP ${response.status}: ${response.statusText}`) as ApiError;
        error.status = response.status;
        error.statusText = response.statusText;
        try {
          error.data = await response.json();
        } catch {
          // Response isn't JSON
        }
        throw error;
      }

      // Handle empty responses
      const contentLength = response.headers.get('content-length');
      if (contentLength === '0' || response.status === 204) {
        return undefined as T;
      }

      // Parse JSON response
      return response.json();
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        const timeoutError = new Error(`Request timeout after ${timeout}ms`) as ApiError;
        timeoutError.status = 408;
        timeoutError.statusText = 'Request Timeout';
        throw timeoutError;
      }

      throw error;
    }
  }

  return {
    /**
     * GET request
     */
    get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
      return request<T>(endpoint, { ...options, method: 'GET' });
    },

    /**
     * POST request with JSON body
     */
    post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
      return request<T>(endpoint, {
        ...options,
        method: 'POST',
        body: data ? JSON.stringify(data) : undefined,
      });
    },

    /**
     * PUT request with JSON body
     */
    put<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
      return request<T>(endpoint, {
        ...options,
        method: 'PUT',
        body: data ? JSON.stringify(data) : undefined,
      });
    },

    /**
     * PATCH request with JSON body
     */
    patch<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
      return request<T>(endpoint, {
        ...options,
        method: 'PATCH',
        body: data ? JSON.stringify(data) : undefined,
      });
    },

    /**
     * DELETE request
     */
    delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
      return request<T>(endpoint, { ...options, method: 'DELETE' });
    },

    /**
     * Raw request with full control
     */
    request,
  };
}

// ============================================
// 🚀 Default instance
// ============================================

/**
 * Default API client without a base URL.
 * Use for one-off requests or configure with createApiClient() for a base URL.
 */
export const api = createApiClient();

