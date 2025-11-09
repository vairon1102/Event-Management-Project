import request from 'supertest';
import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import tagRoutes from '../routes/tagRoutes';
import pool from '../config/database';

dotenv.config();

const createTestApp = (): Express => {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/tags', tagRoutes);
  return app;
};

describe('Tags API', () => {
  let app: Express;
  let createdTagId: string;

  beforeAll(async () => {
    app = createTestApp();
    await pool.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
      CREATE TABLE IF NOT EXISTS tags (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(100) NOT NULL UNIQUE,
        color VARCHAR(7) NOT NULL DEFAULT '#3B82F6',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
  });

  afterAll(async () => {
    if (createdTagId) {
      await pool.query('DELETE FROM tags WHERE id = $1', [createdTagId]);
    }
    await pool.end();
  });

  describe('POST /api/tags', () => {
    it('should create a new tag', async () => {
      const tagData = {
        name: 'Test Tag',
        color: '#FF5733',
      };

      const response = await request(app)
        .post('/api/tags')
        .send(tagData)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(tagData.name);
      expect(response.body.color).toBe(tagData.color);
      createdTagId = response.body.id;
    });

    it('should return 400 if name is missing', async () => {
      const tagData = {
        color: '#FF5733',
      };

      await request(app)
        .post('/api/tags')
        .send(tagData)
        .expect(400);
    });
  });

  describe('GET /api/tags', () => {
    it('should get all tags', async () => {
      const response = await request(app)
        .get('/api/tags')
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
    });
  });

  describe('GET /api/tags/:id', () => {
    it('should get tag by id', async () => {
      if (!createdTagId) {
        const tagData = { name: 'Test Tag' };
        const createResponse = await request(app)
          .post('/api/tags')
          .send(tagData);
        createdTagId = createResponse.body.id;
      }

      const response = await request(app)
        .get(`/api/tags/${createdTagId}`)
        .expect(200);

      expect(response.body.id).toBe(createdTagId);
    });
  });
});

