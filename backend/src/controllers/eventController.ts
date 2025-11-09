import { Request, Response } from 'express';
import { EventService } from '../services/eventService';
import { CreateEventInput, UpdateEventInput } from '../types';

const eventService = new EventService();

export class EventController {
  /**
   * GET /api/events
   * Get all events
   */
  async getAllEvents(req: Request, res: Response): Promise<void> {
    try {
      const events = await eventService.getAllEvents();
      res.status(200).json(events);
    } catch (error) {
      console.error('Error fetching events:', error);
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  }

  /**
   * GET /api/events/:id
   * Get event by ID
   */
  async getEventById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const event = await eventService.getEventById(id);

      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      res.status(200).json(event);
    } catch (error) {
      console.error('Error fetching event:', error);
      res.status(500).json({ error: 'Failed to fetch event' });
    }
  }

  /**
   * POST /api/events
   * Create a new event
   */
  async createEvent(req: Request, res: Response): Promise<void> {
    try {
      console.log('[EventController] POST /api/events called');
      console.log('[EventController] Request body:', req.body);
      console.log('[EventController] Request method:', req.method);
      console.log('[EventController] Request path:', req.path);
      
      const input: CreateEventInput = req.body;

      // Validation
      if (!input.title || !input.date) {
        console.log('[EventController] Validation failed: missing title or date');
        res.status(400).json({ error: 'Title and date are required' });
        return;
      }

      // Validate date format
      if (isNaN(Date.parse(input.date))) {
        res.status(400).json({ error: 'Invalid date format. Use ISO 8601 format' });
        return;
      }

      const event = await eventService.createEvent(input);
      res.status(201).json(event);
    } catch (error) {
      console.error('Error creating event:', error);
      res.status(500).json({ error: 'Failed to create event' });
    }
  }

  /**
   * PUT /api/events/:id
   * Update an event
   */
  async updateEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const input: UpdateEventInput = req.body;

      // Validate date if provided
      if (input.date && isNaN(Date.parse(input.date))) {
        res.status(400).json({ error: 'Invalid date format. Use ISO 8601 format' });
        return;
      }

      const event = await eventService.updateEvent(id, input);

      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      res.status(200).json(event);
    } catch (error) {
      console.error('Error updating event:', error);
      res.status(500).json({ error: 'Failed to update event' });
    }
  }

  /**
   * DELETE /api/events/:id
   * Delete an event
   */
  async deleteEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await eventService.deleteEvent(id);

      if (!deleted) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting event:', error);
      res.status(500).json({ error: 'Failed to delete event' });
    }
  }

  /**
   * POST /api/events/:id/tags/:tagId
   * Add a tag to an event
   */
  async addTagToEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, tagId } = req.params;
      const success = await eventService.addTagToEvent(id, tagId);

      if (!success) {
        res.status(400).json({ error: 'Failed to add tag to event' });
        return;
      }

      res.status(200).json({ message: 'Tag added to event successfully' });
    } catch (error) {
      console.error('Error adding tag to event:', error);
      res.status(500).json({ error: 'Failed to add tag to event' });
    }
  }

  /**
   * DELETE /api/events/:id/tags/:tagId
   * Remove a tag from an event
   */
  async removeTagFromEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, tagId } = req.params;
      const success = await eventService.removeTagFromEvent(id, tagId);

      if (!success) {
        res.status(404).json({ error: 'Tag not found on event' });
        return;
      }

      res.status(200).json({ message: 'Tag removed from event successfully' });
    } catch (error) {
      console.error('Error removing tag from event:', error);
      res.status(500).json({ error: 'Failed to remove tag from event' });
    }
  }

  /**
   * POST /api/events/:id/participants/:participantId
   * Add a participant to an event
   */
  async addParticipantToEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, participantId } = req.params;
      const success = await eventService.addParticipantToEvent(id, participantId);

      if (!success) {
        res.status(400).json({ error: 'Failed to add participant to event' });
        return;
      }

      res.status(200).json({ message: 'Participant added to event successfully' });
    } catch (error) {
      console.error('Error adding participant to event:', error);
      res.status(500).json({ error: 'Failed to add participant to event' });
    }
  }

  /**
   * DELETE /api/events/:id/participants/:participantId
   * Remove a participant from an event
   */
  async removeParticipantFromEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id, participantId } = req.params;
      const success = await eventService.removeParticipantFromEvent(id, participantId);

      if (!success) {
        res.status(404).json({ error: 'Participant not found on event' });
        return;
      }

      res.status(200).json({ message: 'Participant removed from event successfully' });
    } catch (error) {
      console.error('Error removing participant from event:', error);
      res.status(500).json({ error: 'Failed to remove participant from event' });
    }
  }

  /**
   * GET /api/events/search
   * Search events with filters
   */
  async searchEvents(req: Request, res: Response): Promise<void> {
    try {
      const { q, location, dateFrom, dateTo, tagIds } = req.query;

      const filters: any = {};
      if (q) filters.q = q as string;
      if (location) filters.location = location as string;
      if (dateFrom) filters.dateFrom = dateFrom as string;
      if (dateTo) filters.dateTo = dateTo as string;
      if (tagIds) {
        filters.tagIds = Array.isArray(tagIds) ? tagIds : [tagIds];
      }

      const events = await eventService.searchEvents(filters);
      res.status(200).json(events);
    } catch (error) {
      console.error('Error searching events:', error);
      res.status(500).json({ error: 'Failed to search events' });
    }
  }
}

