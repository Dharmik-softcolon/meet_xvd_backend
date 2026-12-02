import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MainScreenConfig from '../models/MainScreenConfig.js';

dotenv.config();

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/xvddownloaderplay';

async function updateDb() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Connected to MongoDB:', MONGO_URI);

        const collection = mongoose.connection.collection('mainscreenconfigs');

        // 1. Unset the wrong bannerCctUrls field completely from mainscreenconfigs
        await collection.updateMany({}, {
            $unset: { bannerCctUrls: 1 },
            $set: { bannerImageUrls: [] },
        });

        const updatedDoc = await collection.findOne();
        console.log('✅ Updated mainscreenconfigs doc (bannerCctUrls removed, bannerImageUrls added):');
        console.log(JSON.stringify(updatedDoc, null, 2));

        await mongoose.disconnect();
        console.log('Disconnected from MongoDB.');
    } catch (err) {
        console.error('Error updating DB:', err);
        process.exit(1);
    }
}

updateDb();
