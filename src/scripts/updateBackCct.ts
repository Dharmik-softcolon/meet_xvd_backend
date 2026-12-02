import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import StepManagement from '../models/StepManagement.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/xvddownloaderplay';

async function updateDb() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(MONGO_URI);
        console.log(' Connected to MongoDB');

        let stepMgmt = await StepManagement.findOne();
        if (!stepMgmt) {
            console.log('No StepManagement document found. Creating a new one...');
            stepMgmt = await StepManagement.create({
                backCctCount: 2,
                backCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
            });
        } else {
            console.log('Updating existing StepManagement document with Back CCT fields (backCctCount, backCctUrls)...');
            stepMgmt.backCctCount = 2;
            stepMgmt.backCctUrls = ['https://thekidswear.in/', 'https://thekidswear.in/'];
            // Remove legacy showBackCct field if present
            await StepManagement.updateOne({ _id: stepMgmt._id }, {
                $set: {
                    backCctCount: 2,
                    backCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/']
                },
                $unset: { showBackCct: 1, isBackCctShow: 1 }
            });
            stepMgmt = await StepManagement.findById(stepMgmt._id);
        }

        console.log('\n================ UPDATED STEP MANAGEMENT ================');
        console.log(JSON.stringify(stepMgmt, null, 2));

        await mongoose.disconnect();
        console.log('\n Database updated successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Error updating MongoDB:', err);
        process.exit(1);
    }
}

updateDb();
