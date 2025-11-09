// Event types
export interface Event {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  date: string;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface EventWithRelations extends Event {
  tags?: Tag[];
  participants?: Participant[];
}

export interface CreateEventInput {
  title: string;
  description?: string;
  location?: string;
  date: string;
  image_url?: string;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  location?: string;
  date?: string;
  image_url?: string;
}

// Tag types
export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
  updated_at: string;
}

export interface CreateTagInput {
  name: string;
  color?: string;
}

export interface UpdateTagInput {
  name?: string;
  color?: string;
}

// Participant types
export interface Participant {
  id: string;
  first_name: string;
  last_name: string;
  email: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface ParticipantWithEvents extends Participant {
  events?: Array<Event & { is_past?: boolean }>;
}

export interface CreateParticipantInput {
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
}

export interface UpdateParticipantInput {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
}

// Search filters
export interface EventSearchFilters {
  q?: string;
  location?: string;
  dateFrom?: string;
  dateTo?: string;
  tagIds?: string[];
}

