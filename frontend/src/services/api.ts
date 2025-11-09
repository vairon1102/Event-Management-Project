import type {
  Event,
  EventWithRelations,
  Tag,
  Participant,
  ParticipantWithEvents,
  CreateEventInput,
  UpdateEventInput,
  CreateTagInput,
  UpdateTagInput,
  CreateParticipantInput,
  UpdateParticipantInput,
  EventSearchFilters,
} from '../types';

// Use relative path in development, full URL in production if needed
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    console.log(`[API] ${options.method || 'GET'} ${url}`, options.body ? JSON.parse(options.body as string) : '');
    
    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Unknown error' }));
      const errorMessage = error.error || `HTTP error! status: ${response.status}`;
      console.error(`[API] Error: ${errorMessage} (${response.status})`);
      throw new Error(errorMessage);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return null as T;
    }

    const data = await response.json();
    console.log(`[API] Success:`, data);
    return data;
  } catch (error) {
    console.error(`[API] Request failed:`, error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Network error: Failed to fetch');
  }
}

// Events API
export const eventsApi = {
  getAll: () => request<Event[]>('/events'),
  getById: (id: string) => request<EventWithRelations>(`/events/${id}`),
  create: (data: CreateEventInput) => 
    request<Event>('/events', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: UpdateEventInput) =>
    request<Event>(`/events/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<null>(`/events/${id}`, {
      method: 'DELETE',
    }),
  search: (filters: EventSearchFilters) => {
    const params = new URLSearchParams();
    if (filters.q) params.append('q', filters.q);
    if (filters.location) params.append('location', filters.location);
    if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.append('dateTo', filters.dateTo);
    if (filters.tagIds && filters.tagIds.length > 0) {
      filters.tagIds.forEach(id => params.append('tagIds', id));
    }
    return request<Event[]>(`/events/search?${params.toString()}`);
  },
  addTag: (eventId: string, tagId: string) =>
    request<{ message: string }>(`/events/${eventId}/tags/${tagId}`, {
      method: 'POST',
    }),
  removeTag: (eventId: string, tagId: string) =>
    request<{ message: string }>(`/events/${eventId}/tags/${tagId}`, {
      method: 'DELETE',
    }),
  addParticipant: (eventId: string, participantId: string) =>
    request<{ message: string }>(`/events/${eventId}/participants/${participantId}`, {
      method: 'POST',
    }),
  removeParticipant: (eventId: string, participantId: string) =>
    request<{ message: string }>(`/events/${eventId}/participants/${participantId}`, {
      method: 'DELETE',
    }),
};

// Tags API
export const tagsApi = {
  getAll: () => request<Tag[]>('/tags'),
  getById: (id: string) => request<Tag>(`/tags/${id}`),
  getEvents: (id: string) => request<Event[]>(`/tags/${id}/events`),
  create: (data: CreateTagInput) =>
    request<Tag>('/tags', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: UpdateTagInput) =>
    request<Tag>(`/tags/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<null>(`/tags/${id}`, {
      method: 'DELETE',
    }),
};

// Participants API
export const participantsApi = {
  getAll: () => request<Participant[]>('/participants'),
  getById: (id: string) => request<ParticipantWithEvents>(`/participants/${id}`),
  getEvents: (id: string) => request<Event[]>(`/participants/${id}/events`),
  create: (data: CreateParticipantInput) =>
    request<Participant>('/participants', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: UpdateParticipantInput) =>
    request<Participant>(`/participants/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    request<null>(`/participants/${id}`, {
      method: 'DELETE',
    }),
};

// Weather API
export const weatherApi = {
  getCurrent: (location: string) =>
    request<any>(`/weather/current?location=${encodeURIComponent(location)}`),
  getForecast: (location: string, eventDate?: string) => {
    const params = new URLSearchParams();
    params.append('location', location);
    if (eventDate) params.append('eventDate', eventDate);
    return request<any>(`/weather/forecast?${params.toString()}`);
  },
  getStatus: () => request<{ available: boolean; message: string }>('/weather/status'),
};
