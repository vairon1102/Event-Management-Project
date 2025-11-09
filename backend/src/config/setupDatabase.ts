/**
 * This file can be run directly to set up the database
 * Usage: ts-node src/config/setupDatabase.ts
 */
import { initializeDatabase, testDatabaseConnection } from './initDatabase';

async function setup() {
  console.log('🔄 Setting up database...');
  
  try {
    const isConnected = await testDatabaseConnection();
    if (!isConnected) {
      console.error('❌ Database connection failed');
      process.exit(1);
    }
    
    await initializeDatabase();
    console.log('✅ Database setup complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

setup();

