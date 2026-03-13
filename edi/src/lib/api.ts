const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || 'http://localhost:3001';

export type ApiError = {
  error: string;
  field?: string;
  message?: string;
};

type RequestOptions = RequestInit & {
  skipJson?: boolean;
};

const buildHeaders = (headers?: HeadersInit): HeadersInit => ({
  'Content-Type': 'application/json',
  ...(headers || {})
});

const request = async <T = unknown>(path: string, options: RequestOptions = {}): Promise<T> => {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: buildHeaders(options.headers)
    });

    if (!response.ok) {
      let errorData: ApiError | string;
      const contentType = response.headers.get('content-type');
      
      try {
        if (contentType?.includes('application/json')) {
          errorData = await response.json();
        } else {
          errorData = await response.text();
        }
      } catch {
        errorData = `Request to ${path} failed with status ${response.status}`;
      }

      // Handle different error formats
      if (typeof errorData === 'object' && errorData !== null && 'error' in errorData) {
        throw new Error((errorData as ApiError).error);
      }
      
      throw new Error(
        typeof errorData === 'string' 
          ? errorData 
          : `Request to ${path} failed`
      );
    }

    if (options.skipJson) {
      return undefined as T;
    }

    const data = await response.json();
    return (data?.data ?? data) as T;
  } catch (error) {
    // Re-throw with more context
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Request to ${path} failed: ${String(error)}`);
  }
};

export const backendApi = {
  health: () => request<{ status: string }>('/api/health'),

  syncUser: (user: { email: string; name?: string; location?: string }) =>
    request('/api/users/sync', {
      method: 'POST',
      body: JSON.stringify(user)
    }),

  fetchUserState: (email: string) => request(`/api/state/${encodeURIComponent(email)}`),

  fetchGroups: () => request('/api/groups'),
  fetchNearbyGroups: (params: { lat: number; lng: number; radius_km: number }) =>
    request(`/api/groups/nearby?lat=${encodeURIComponent(params.lat)}&lng=${encodeURIComponent(params.lng)}&radius_km=${encodeURIComponent(params.radius_km)}`),

  fetchGroupById: (id: number | string) => request(`/api/groups/${id}`),

  createGroup: (payload: any) =>
    request('/api/groups', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  joinGroup: (groupId: number | string, payload: any) =>
    request(`/api/groups/${groupId}/join`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  fetchGroupMembers: (groupId: number | string) => request(`/api/groups/${groupId}/members`),

  fetchGroupMessages: (groupId: number | string) => request(`/api/groups/${groupId}/messages`),

  sendGroupMessage: (groupId: number | string, payload: any) =>
    request(`/api/groups/${groupId}/messages`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  saveWishlistItem: (payload: any) =>
    request('/api/wishlist', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  lookupLocation: (payload?: { latitude?: number; longitude?: number; ip?: string }) =>
    request('/api/location/lookup', {
      method: 'POST',
      body: JSON.stringify(payload || {})
    })
};

export { API_BASE_URL };


