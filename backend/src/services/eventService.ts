import pool from '../config/database';
import { Event, EventWithRelations, CreateEventInput, UpdateEventInput } from '../types';

export class EventService {
  /**
   * Get all events
   */
  async getAllEvents(): Promise<Event[]> {
    const result = await pool.query<Event>(
      'SELECT * FROM events ORDER BY date ASC'
    );
    return result.rows;
  }

  /**
   * Get event by ID
   */
  async getEventById(id: string): Promise<EventWithRelations | null> {
    // Get event
    const eventResult = await pool.query<Event>(
      'SELECT * FROM events WHERE id = $1',
      [id]
    );

    if (eventResult.rows.length === 0) {
      return null;
    }

    const event = eventResult.rows[0];

    // Get associated tags
    const tagsResult = await pool.query(
      `SELECT t.* FROM tags t
       INNER JOIN event_tags et ON t.id = et.tag_id
       WHERE et.event_id = $1`,
      [id]
    );

    // Get associated participants
    const participantsResult = await pool.query(
      `SELECT p.* FROM participants p
       INNER JOIN event_participants ep ON p.id = ep.participant_id
       WHERE ep.event_id = $1`,
      [id]
    );

    return {
      ...event,
      tags: tagsResult.rows,
      participants: participantsResult.rows,
    };
  }

  /**
   * Create a new event
   */
  async createEvent(input: CreateEventInput): Promise<Event> {
    const { title, description, location, date, image_url } = input;

    const result = await pool.query<Event>(
      `INSERT INTO events (title, description, location, date, image_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [title, description || null, location || null, date, image_url || null]
    );

    return result.rows[0];
  }

  /**
   * Update an event
   */
  async updateEvent(id: string, input: UpdateEventInput): Promise<Event | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (input.title !== undefined) {
      fields.push(`title = $${paramCount++}`);
      values.push(input.title);
    }
    if (input.description !== undefined) {
      fields.push(`description = $${paramCount++}`);
      values.push(input.description);
    }
    if (input.location !== undefined) {
      fields.push(`location = $${paramCount++}`);
      values.push(input.location);
    }
    if (input.date !== undefined) {
      fields.push(`date = $${paramCount++}`);
      values.push(input.date);
    }
    if (input.image_url !== undefined) {
      fields.push(`image_url = $${paramCount++}`);
      values.push(input.image_url);
    }

    if (fields.length === 0) {
      // No fields to update, return existing event
      return this.getEventById(id);
    }

    values.push(id);
    const query = `UPDATE events SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    const result = await pool.query<Event>(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  /**
   * Delete an event
   */
  async deleteEvent(id: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM events WHERE id = $1',
      [id]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }

  /**
   * Add a tag to an event
   */
  async addTagToEvent(eventId: string, tagId: string): Promise<boolean> {
    try {
      await pool.query(
        'INSERT INTO event_tags (event_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [eventId, tagId]
      );
      return true;
    } catch (error) {
      console.error('Error adding tag to event:', error);
      return false;
    }
  }

  /**
   * Remove a tag from an event
   */
  async removeTagFromEvent(eventId: string, tagId: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM event_tags WHERE event_id = $1 AND tag_id = $2',
      [eventId, tagId]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }

  /**
   * Add a participant to an event
   */
  async addParticipantToEvent(eventId: string, participantId: string): Promise<boolean> {
    try {
      await pool.query(
        'INSERT INTO event_participants (event_id, participant_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [eventId, participantId]
      );
      return true;
    } catch (error) {
      console.error('Error adding participant to event:', error);
      return false;
    }
  }

  /**
   * Remove a participant from an event
   */
  async removeParticipantFromEvent(eventId: string, participantId: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM event_participants WHERE event_id = $1 AND participant_id = $2',
      [eventId, participantId]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }

  /**
   * Search events with filters
   */
  async searchEvents(filters: {
    q?: string;
    location?: string;
    dateFrom?: string;
    dateTo?: string;
    tagIds?: string[];
  }): Promise<Event[]> {
    let query = 'SELECT DISTINCT e.* FROM events e';
    const conditions: string[] = [];
    const params: any[] = [];
    let paramCount = 1;

    // Join with tags if filtering by tags
    if (filters.tagIds && filters.tagIds.length > 0) {
      query += ' INNER JOIN event_tags et ON e.id = et.event_id';
    }

    // Search query (title, description, or location)
    if (filters.q) {
      conditions.push(`(e.title ILIKE $${paramCount} OR e.description ILIKE $${paramCount} OR e.location ILIKE $${paramCount})`);
      params.push(`%${filters.q}%`);
      paramCount++;
    }

    // Location filter
    if (filters.location) {
      conditions.push(`e.location ILIKE $${paramCount}`);
      params.push(`%${filters.location}%`);
      paramCount++;
    }

    // Date range filters
    if (filters.dateFrom) {
      conditions.push(`e.date >= $${paramCount}`);
      params.push(filters.dateFrom);
      paramCount++;
    }

    if (filters.dateTo) {
      conditions.push(`e.date <= $${paramCount}`);
      params.push(filters.dateTo);
      paramCount++;
    }

    // Tag filter
    if (filters.tagIds && filters.tagIds.length > 0) {
      conditions.push(`et.tag_id = ANY($${paramCount})`);
      params.push(filters.tagIds);
      paramCount++;
    }

    if (conditions.length > 0) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    query += ' ORDER BY e.date ASC';

    const result = await pool.query<Event>(query, params);
    return result.rows;
  }
}

