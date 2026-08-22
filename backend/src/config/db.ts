import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoMemoryServer: MongoMemoryServer | null = null;

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/life_planner';
  
  try {
    // Attempt connecting to local/provided MongoDB instance
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2000 });
    console.log(`✅ Connected to MongoDB at: ${uri}`);
  } catch (error) {
    console.log('⚠️ Local MongoDB not detected, launching in-memory MongoDB instance...');
    try {
      mongoMemoryServer = await MongoMemoryServer.create();
      const memoryUri = mongoMemoryServer.getUri();
      await mongoose.connect(memoryUri);
      console.log(`✅ In-Memory MongoDB connected: ${memoryUri}`);
    } catch (memError) {
      console.error('❌ Failed to start In-Memory MongoDB:', memError);
      process.exit(1);
    }
  }
};
