import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const cleanDatabase = async () => {
    try {
        const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/xvddownloaderplay';
        console.log('Connecting to MongoDB:', mongoURI);
        await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 5000 });
        console.log('Connected to MongoDB successfully.');

        const db = mongoose.connection.db;
        if (!db) {
            throw new Error('Database connection not established.');
        }

        // Drop the legacy adconfigs collection completely to eliminate duplication
        const collections = await db.listCollections().toArray();
        const hasAdConfigs = collections.some(c => c.name === 'adconfigs');

        if (hasAdConfigs) {
            await db.dropCollection('adconfigs');
            console.log('🗑️ Successfully dropped legacy "adconfigs" collection from MongoDB!');
        } else {
            console.log('ℹ️ "adconfigs" collection does not exist in MongoDB.');
        }

        // List remaining collections
        const remaining = await db.listCollections().toArray();
        console.log('--- Active collections in MongoDB ---');
        remaining.forEach(c => console.log('📁', c.name));

        await mongoose.disconnect();
        console.log('Database cleanup completed.');
        process.exit(0);
    } catch (err: any) {
        console.error('Database cleanup error:', err.message);
        process.exit(1);
    }
};

cleanDatabase();
