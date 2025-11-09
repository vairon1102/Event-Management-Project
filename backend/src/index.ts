import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, testDatabaseConnection } from './config/initDatabase';

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', message: 'Event Management API is running' });
});

// API routes
import eventRoutes from './routes/eventRoutes';
import tagRoutes from './routes/tagRoutes';
import participantRoutes from './routes/participantRoutes';
import weatherRoutes from './routes/weatherRoutes';

app.use('/api/events', eventRoutes);
app.use('/api/tags', tagRoutes);
app.use('/api/participants', participantRoutes);
app.use('/api/weather', weatherRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  console.log(`[404] Route not found: ${req.method} ${req.path}`);
  console.log(`[404] Original URL: ${req.originalUrl}`);
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: Function) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Initialize database and start server
async function startServer() {
  try {
    // Test database connection
    const isConnected = await testDatabaseConnection();
    if (!isConnected) {
      console.error('❌ Failed to connect to database. Exiting...');
      process.exit(1);
    }

    // Initialize database schema
    await initializeDatabase();

    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️  Database: ${process.env.DB_NAME || 'event_management'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

