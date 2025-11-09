import pool from '../config/database';
import { Participant, ParticipantWithEvents, CreateParticipantInput, UpdateParticipantInput } from '../types';

export class ParticipantService {
  /**
   * Get all participants
   */
  async getAllParticipants(): Promise<Participant[]> {
    const result = await pool.query<Participant>(
      'SELECT * FROM participants ORDER BY last_name ASC, first_name ASC'
    );
    return result.rows;
  }

  /**
   * Get participant by ID
   */
  async getParticipantById(id: string): Promise<ParticipantWithEvents | null> {
    // Get participant
    const participantResult = await pool.query<Participant>(
      'SELECT * FROM participants WHERE id = $1',
      [id]
    );

    if (participantResult.rows.length === 0) {
      return null;
    }

    const participant = participantResult.rows[0];

    // Get all events for this participant with indication of past/upcoming
    const eventsResult = await pool.query(
      `SELECT 
         e.*,
         CASE 
           WHEN e.date < CURRENT_TIMESTAMP THEN true 
           ELSE false 
         END as is_past
       FROM events e
       INNER JOIN event_participants ep ON e.id = ep.event_id
       WHERE ep.participant_id = $1
       ORDER BY e.date ASC`,
      [id]
    );

    return {
      ...participant,
      events: eventsResult.rows,
    };
  }

  /**
   * Create a new participant
   */
  async createParticipant(input: CreateParticipantInput): Promise<Participant> {
    const { first_name, last_name, email, phone } = input;

    const result = await pool.query<Participant>(
      `INSERT INTO participants (first_name, last_name, email, phone)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [first_name, last_name, email || null, phone || null]
    );

    return result.rows[0];
  }

  /**
   * Update a participant
   */
  async updateParticipant(id: string, input: UpdateParticipantInput): Promise<Participant | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (input.first_name !== undefined) {
      fields.push(`first_name = $${paramCount++}`);
      values.push(input.first_name);
    }
    if (input.last_name !== undefined) {
      fields.push(`last_name = $${paramCount++}`);
      values.push(input.last_name);
    }
    if (input.email !== undefined) {
      fields.push(`email = $${paramCount++}`);
      values.push(input.email);
    }
    if (input.phone !== undefined) {
      fields.push(`phone = $${paramCount++}`);
      values.push(input.phone);
    }

    if (fields.length === 0) {
      return this.getParticipantById(id);
    }

    values.push(id);
    const query = `UPDATE participants SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    const result = await pool.query<Participant>(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  /**
   * Delete a participant
   */
  async deleteParticipant(id: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM participants WHERE id = $1',
      [id]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }

  /**
   * Get all events for a participant
   */
  async getEventsByParticipantId(participantId: string) {
    const result = await pool.query(
      `SELECT 
         e.*,
         CASE 
           WHEN e.date < CURRENT_TIMESTAMP THEN true 
           ELSE false 
         END as is_past
       FROM events e
       INNER JOIN event_participants ep ON e.id = ep.event_id
       WHERE ep.participant_id = $1
       ORDER BY e.date ASC`,
      [participantId]
    );
    return result.rows;
  }
}

