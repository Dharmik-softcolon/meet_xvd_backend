import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const updateBottomMenuCct = async () => {
    try {
        const mongoURI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/xvddownloaderplay';
        console.log(' Connecting to MongoDB:', mongoURI);
        await mongoose.connect(mongoURI);

        const collection = mongoose.connection.collection('bottommenuconfigs');

        // Update document: set count fields and unset old boolean fields
        const result = await collection.updateMany(
            {},
            {
                $set: {
                    homeCctCount: 2,
                    searchCctCount: 2,
                    downloadCctCount: 2,
                    playerCctCount: 2,
                },
                $unset: {
                    isHomeCctShow: '',
                    isSearchCctShow: '',
                    isDownloadCctShow: '',
                    isPlayerCctShow: '',
                },
            }
        );

        console.log(' Matched and updated count:', result.modifiedCount);

        const updatedDoc = await collection.findOne({});
        console.log(' Updated BottomMenuConfig Document:');
        console.log(JSON.stringify(updatedDoc, null, 2));

        await mongoose.disconnect();
        console.log(' Migration finished successfully!');
        process.exit(0);
    } catch (err) {
        console.error(' Error migrating BottomMenuConfig:', err);
        process.exit(1);
    }
};

updateBottomMenuCct();
