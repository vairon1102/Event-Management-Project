// Event types
export interface Event {
  id: string;
  title: string;
  description: string | null;
  location: string | null;
  date: Date;
  image_url: string | null;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithRelations extends Event {
  tags?: Tag[];
  participants?: Participant[];
}

export interface CreateEventInput {
  title: string;
  description?: string;
  location?: string;
  date: string; // ISO date string
  image_url?: string;
}

export interface UpdateEventInput {
  title?: string;
  description?: string;
  location?: string;
  date?: string; // ISO date string
  image_url?: string;
}

// Tag types
export interface Tag {
  id: string;
  name: string;
  color: string; // Hex color code
  created_at: Date;
  updated_at: Date;
}

export interface CreateTagInput {
  name: string;
  color?: string; // Hex color code, defaults to #3B82F6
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
  created_at: Date;
  updated_at: Date;
}

export interface ParticipantWithEvents extends Participant {
  events?: Event[];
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

// Relationship types
export interface EventTagRelation {
  event_id: string;
  tag_id: string;
}

export interface EventParticipantRelation {
  event_id: string;
  participant_id: string;
}

// Search and filter types
export interface EventSearchFilters {
  q?: string; // Search query (title, description)
  location?: string;
  dateFrom?: string; // ISO date string
  dateTo?: string; // ISO date string
  tagIds?: string[]; // Array of tag IDs
}

