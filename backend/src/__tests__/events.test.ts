import request from 'supertest';
import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import eventRoutes from '../routes/eventRoutes';
import pool from '../config/database';

dotenv.config();

// Create test app
const createTestApp = (): Express => {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/events', eventRoutes);
  return app;
};

describe('Events API', () => {
  let app: Express;
  let createdEventId: string;
  let createdTagId: string;
  let createdParticipantId: string;

  beforeAll(async () => {
    app = createTestApp();
    // Ensure database is initialized
    await pool.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      CREATE TABLE IF NOT EXISTS events (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        title VARCHAR(255) NOT NULL,
        description TEXT,
        location VARCHAR(255),
        date TIMESTAMP WITH TIME ZONE NOT NULL,
        image_url VARCHAR(500),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
  });

  afterAll(async () => {
    // Cleanup
    if (createdEventId) {
      await pool.query('DELETE FROM events WHERE id = $1', [createdEventId]);
    }
    if (createdTagId) {
      await pool.query('DELETE FROM tags WHERE id = $1', [createdTagId]);
    }
    if (createdParticipantId) {
      await pool.query('DELETE FROM participants WHERE id = $1', [createdParticipantId]);
    }
    await pool.end();
  });

  describe('POST /api/events', () => {
    it('should create a new event', async () => {
      const eventData = {
        title: 'Test Event',
        description: 'This is a test event',
        location: 'Test Location',
        date: '2025-12-31T10:00:00Z',
      };

      const response = await request(app)
        .post('/api/events')
        .send(eventData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.title).toBe(eventData.title);
      expect(response.body.description).toBe(eventData.description);
      expect(response.body.location).toBe(eventData.location);
      createdEventId = response.body.id;
    });

    it('should return 400 if title is missing', async () => {
      const eventData = {
        description: 'Test description',
        date: '2025-12-31T10:00:00Z',
      };

      await request(app)
        .post('/api/events')
        .send(eventData)
        .expect(400);
    });

    it('should return 400 if date is missing', async () => {
      const eventData = {
        title: 'Test Event',
        description: 'Test description',
      };

      await request(app)
        .post('/api/events')
        .send(eventData)
        .expect(400);
    });
  });

  describe('GET /api/events', () => {
    it('should get all events', async () => {
      const response = await request(app)
        .get('/api/events')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/events/:id', () => {
    it('should get event by id', async () => {
      if (!createdEventId) {
        // Create event first if not created
        const eventData = {
          title: 'Test Event',
          date: '2025-12-31T10:00:00Z',
        };
        const createResponse = await request(app)
          .post('/api/events')
          .send(eventData);
        createdEventId = createResponse.body.id;
      }

      const response = await request(app)
        .get(`/api/events/${createdEventId}`)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body.id).toBe(createdEventId);
    });

    it('should return 404 for non-existent event', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      await request(app)
        .get(`/api/events/${fakeId}`)
        .expect(404);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('should update an event', async () => {
      if (!createdEventId) {
        const eventData = {
          title: 'Test Event',
          date: '2025-12-31T10:00:00Z',
        };
        const createResponse = await request(app)
          .post('/api/events')
          .send(eventData);
        createdEventId = createResponse.body.id;
      }

      const updateData = {
        title: 'Updated Test Event',
        description: 'Updated description',
      };

      const response = await request(app)
        .put(`/api/events/${createdEventId}`)
        .send(updateData)
        .expect(200);

      expect(response.body.title).toBe(updateData.title);
      expect(response.body.description).toBe(updateData.description);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('should delete an event', async () => {
      // Create a new event for deletion
      const eventData = {
        title: 'Event to Delete',
        date: '2025-12-31T10:00:00Z',
      };
      const createResponse = await request(app)
        .post('/api/events')
        .send(eventData);
      const deleteEventId = createResponse.body.id;

      await request(app)
        .delete(`/api/events/${deleteEventId}`)
        .expect(204);

      // Verify it's deleted
      await request(app)
        .get(`/api/events/${deleteEventId}`)
        .expect(404);
    });
  });
});

