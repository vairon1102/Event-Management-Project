import pool from '../config/database';
import { Tag, CreateTagInput, UpdateTagInput } from '../types';

export class TagService {
  /**
   * Get all tags
   */
  async getAllTags(): Promise<Tag[]> {
    const result = await pool.query<Tag>(
      'SELECT * FROM tags ORDER BY name ASC'
    );
    return result.rows;
  }

  /**
   * Get tag by ID
   */
  async getTagById(id: string): Promise<Tag | null> {
    const result = await pool.query<Tag>(
      'SELECT * FROM tags WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  /**
   * Get all events for a specific tag
   */
  async getEventsByTagId(tagId: string) {
    const result = await pool.query(
      `SELECT e.* FROM events e
       INNER JOIN event_tags et ON e.id = et.event_id
       WHERE et.tag_id = $1
       ORDER BY e.date ASC`,
      [tagId]
    );
    return result.rows;
  }

  /**
   * Create a new tag
   */
  async createTag(input: CreateTagInput): Promise<Tag> {
    const { name, color } = input;
    const tagColor = color || '#3B82F6'; // Default blue color

    const result = await pool.query<Tag>(
      `INSERT INTO tags (name, color)
       VALUES ($1, $2)
       RETURNING *`,
      [name, tagColor]
    );

    return result.rows[0];
  }

  /**
   * Update a tag
   */
  async updateTag(id: string, input: UpdateTagInput): Promise<Tag | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (input.name !== undefined) {
      fields.push(`name = $${paramCount++}`);
      values.push(input.name);
    }
    if (input.color !== undefined) {
      fields.push(`color = $${paramCount++}`);
      values.push(input.color);
    }

    if (fields.length === 0) {
      return this.getTagById(id);
    }

    values.push(id);
    const query = `UPDATE tags SET ${fields.join(', ')} WHERE id = $${paramCount} RETURNING *`;

    const result = await pool.query<Tag>(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  /**
   * Delete a tag
   */
  async deleteTag(id: string): Promise<boolean> {
    const result = await pool.query(
      'DELETE FROM tags WHERE id = $1',
      [id]
    );
    return result.rowCount !== null && result.rowCount > 0;
  }
}

