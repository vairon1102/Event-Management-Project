import { Request, Response } from 'express';
import { ParticipantService } from '../services/participantService';
import { CreateParticipantInput, UpdateParticipantInput } from '../types';

const participantService = new ParticipantService();

export class ParticipantController {
  /**
   * GET /api/participants
   * Get all participants
   */
  async getAllParticipants(req: Request, res: Response): Promise<void> {
    try {
      const participants = await participantService.getAllParticipants();
      res.status(200).json(participants);
    } catch (error) {
      console.error('Error fetching participants:', error);
      res.status(500).json({ error: 'Failed to fetch participants' });
    }
  }

  /**
   * GET /api/participants/:id
   * Get participant by ID
   */
  async getParticipantById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const participant = await participantService.getParticipantById(id);

      if (!participant) {
        res.status(404).json({ error: 'Participant not found' });
        return;
      }

      res.status(200).json(participant);
    } catch (error) {
      console.error('Error fetching participant:', error);
      res.status(500).json({ error: 'Failed to fetch participant' });
    }
  }

  /**
   * GET /api/participants/:id/events
   * Get all events for a participant
   */
  async getEventsByParticipantId(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const events = await participantService.getEventsByParticipantId(id);
      res.status(200).json(events);
    } catch (error) {
      console.error('Error fetching events for participant:', error);
      res.status(500).json({ error: 'Failed to fetch events for participant' });
    }
  }

  /**
   * POST /api/participants
   * Create a new participant
   */
  async createParticipant(req: Request, res: Response): Promise<void> {
    try {
      const input: CreateParticipantInput = req.body;

      // Validation
      if (!input.first_name || input.first_name.trim() === '') {
        res.status(400).json({ error: 'First name is required' });
        return;
      }

      if (!input.last_name || input.last_name.trim() === '') {
        res.status(400).json({ error: 'Last name is required' });
        return;
      }

      // Validate email format if provided
      if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
        res.status(400).json({ error: 'Invalid email format' });
        return;
      }

      const participant = await participantService.createParticipant(input);
      res.status(201).json(participant);
    } catch (error: any) {
      console.error('Error creating participant:', error);
      
      // Check for unique constraint violation (email)
      if (error.code === '23505') {
        res.status(409).json({ error: 'Participant with this email already exists' });
        return;
      }

      res.status(500).json({ error: 'Failed to create participant' });
    }
  }

  /**
   * PUT /api/participants/:id
   * Update a participant
   */
  async updateParticipant(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const input: UpdateParticipantInput = req.body;

      // Validate email format if provided
      if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email)) {
        res.status(400).json({ error: 'Invalid email format' });
        return;
      }

      const participant = await participantService.updateParticipant(id, input);

      if (!participant) {
        res.status(404).json({ error: 'Participant not found' });
        return;
      }

      res.status(200).json(participant);
    } catch (error: any) {
      console.error('Error updating participant:', error);
      
      if (error.code === '23505') {
        res.status(409).json({ error: 'Participant with this email already exists' });
        return;
      }

      res.status(500).json({ error: 'Failed to update participant' });
    }
  }

  /**
   * DELETE /api/participants/:id
   * Delete a participant
   */
  async deleteParticipant(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await participantService.deleteParticipant(id);

      if (!deleted) {
        res.status(404).json({ error: 'Participant not found' });
        return;
      }

      res.status(204).send();
    } catch (error) {
      console.error('Error deleting participant:', error);
      res.status(500).json({ error: 'Failed to delete participant' });
    }
  }
}

