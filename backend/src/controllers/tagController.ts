import { Request, Response } from 'express';
import { TagService } from '../services/tagService';
import { CreateTagInput, UpdateTagInput } from '../types';

const tagService = new TagService();

export class TagController {
  /**
   * GET /api/tags
   * Get all tags
   */
  async getAllTags(req: Request, res: Response): Promise<void> {
    try {
      const tags = await tagService.getAllTags();
      res.status(200).json(tags);
    } catch (error) {
      console.error('Error fetching tags:', error);
      res.status(500).json({ error: 'Failed to fetch tags' });
    }
  }

  /**
   * GET /api/tags/:id
   * Get tag by ID
   */
  async getTagById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const tag = await tagService.getTagById(id);

      if (!tag) {
        res.status(404).json({ error: 'Tag not found' });
        return;
      }

      res.status(200).json(tag);
    } catch (error) {
      console.error('Error fetching tag:', error);
      res.status(500).json({ error: 'Failed to fetch tag' });
    }
  }

  /**
   * GET /api/tags/:id/events
   * Get all events for a specific tag
   */
  async getEventsByTagId(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const events = await tagService.getEventsByTagId(id);
      res.status(200).json(events);
    } catch (error) {
      console.error('Error fetching events for tag:', error);
      res.status(500).json({ error: 'Failed to fetch events for tag' });
    }
  }

  /**
   * POST /api/tags
   * Create a new tag
   */
  async createTag(req: Request, res: Response): Promise<void> {
    try {
      const input: CreateTagInput = req.body;

      // Validation
      if (!input.name || input.name.trim() === '') {
        res.status(400).json({ error: 'Tag name is required' });
        return;
      }

      // Validate color format if provided (hex color)
      if (input.color && !/^#[0-9A-F]{6}$/i.test(input.color)) {
        res.status(400).json({ error: 'Invalid color format. Use hex color (e.g., #3B82F6)' });
        return;
      }

      const tag = await tagService.createTag(input);
      res.status(201).json(tag);
    } catch (error: any) {
      console.error('Error creating tag:', error);
      
      // Check for unique constraint violation
      if (error.code === '23505') {
        res.status(409).json({ error: 'Tag with this name already exists' });
        return;
      }

      res.status(500).json({ error: 'Failed to create tag' });
    }
  }

  /**
   * PUT /api/tags/:id
   * Update a tag
   */
  async updateTag(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const input: UpdateTagInput = req.body;

      // Validate color format if provided
      if (input.color && !/^#[0-9A-F]{6}$/i.test(input.color)) {
        res.status(400).json({ error: 'Invalid color format. Use hex color (e.g., #3B82F6)' });
        return;
      }

      const tag = await tagService.updateTag(id, input);

      if (!tag) {
        res.status(404).json({ error: 'Tag not found' });
        return;
      }

      res.status(200).json(tag);
    } catch (error: any) {
      console.error('Error updating tag:', error);
      
      if (error.code === '23505') {
        res.status(409).json({ error: 'Tag with this name already exists' });
        return;
      }

      res.status(500).json({ error: 'Failed to update tag' });
    }
  }

  /**
   * DELETE /api/tags/:id
   * Delete a tag
   */
  async deleteTag(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await tagService.deleteTag(id);

      if (!deleted) {
        res.status(404).json({ error: 'Tag not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting tag:', error);
      res.status(500).json({ error: 'Failed to delete tag' });
    }
  }
}

