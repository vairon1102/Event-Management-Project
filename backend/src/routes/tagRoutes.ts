import { Router } from 'express';
import { TagController } from '../controllers/tagController';

const router = Router();
const tagController = new TagController();

// Get all tags
router.get('/', (req, res) => tagController.getAllTags(req, res));

// Get events by tag ID
router.get('/:id/events', (req, res) => tagController.getEventsByTagId(req, res));

// Get tag by ID
router.get('/:id', (req, res) => tagController.getTagById(req, res));

// Create new tag
router.post('/', (req, res) => tagController.createTag(req, res));

// Update tag
router.put('/:id', (req, res) => tagController.updateTag(req, res));

// Delete tag
router.delete('/:id', (req, res) => tagController.deleteTag(req, res));

export default router;

