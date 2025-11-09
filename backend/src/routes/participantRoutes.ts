import { Router } from 'express';
import { ParticipantController } from '../controllers/participantController';

const router = Router();
const participantController = new ParticipantController();

// Get all participants
router.get('/', (req, res) => participantController.getAllParticipants(req, res));

// Get events by participant ID
router.get('/:id/events', (req, res) => participantController.getEventsByParticipantId(req, res));

// Get participant by ID
router.get('/:id', (req, res) => participantController.getParticipantById(req, res));

// Create new participant
router.post('/', (req, res) => participantController.createParticipant(req, res));

// Update participant
router.put('/:id', (req, res) => participantController.updateParticipant(req, res));

// Delete participant
router.delete('/:id', (req, res) => participantController.deleteParticipant(req, res));

export default router;

