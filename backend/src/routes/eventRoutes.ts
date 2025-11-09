import { Router } from 'express';
import { EventController } from '../controllers/eventController';

const router = Router();
const eventController = new EventController();

// Create new event - MUST be before /:id route
router.post('/', (req, res) => eventController.createEvent(req, res));

// Get all events
router.get('/', (req, res) => eventController.getAllEvents(req, res));

// Search events with filters - MUST be before /:id route
router.get('/search', (req, res) => eventController.searchEvents(req, res));

// Get event by ID
router.get('/:id', (req, res) => eventController.getEventById(req, res));

// Update event
router.put('/:id', (req, res) => eventController.updateEvent(req, res));

// Delete event
router.delete('/:id', (req, res) => eventController.deleteEvent(req, res));

// Add tag to event
router.post('/:id/tags/:tagId', (req, res) => eventController.addTagToEvent(req, res));

// Remove tag from event
router.delete('/:id/tags/:tagId', (req, res) => eventController.removeTagFromEvent(req, res));

// Add participant to event
router.post('/:id/participants/:participantId', (req, res) => 
  eventController.addParticipantToEvent(req, res)
);

// Remove participant from event
router.delete('/:id/participants/:participantId', (req, res) => 
  eventController.removeParticipantFromEvent(req, res)
);

export default router;

