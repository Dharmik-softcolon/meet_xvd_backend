import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import BottomMenuConfig from '../models/BottomMenuConfig.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const updateTabs = async () => {
    try {
        const mongoURI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/xvddownloaderplay';
        await mongoose.connect(mongoURI);
        console.log('📦 Connected to MongoDB:', mongoURI);

        let bottomMenu = await BottomMenuConfig.findOne();
        if (!bottomMenu) {
            bottomMenu = await BottomMenuConfig.create({
                homeCctCount: 2,
                homeCctUrls: ['https://thekidswear.in/'],
                isSearchTabShow: true,
                searchCctCount: 2,
                searchCctUrls: ['https://thekidswear.in/'],
                isDownloadTabShow: true,
                downloadCctCount: 2,
                downloadCctUrls: ['https://thekidswear.in/'],
                isPlayerTabShow: true,
                playerCctCount: 2,
                playerCctUrls: ['https://thekidswear.in/'],
            });
            console.log('✅ Created fresh BottomMenuConfig with tab visibility flags');
        } else {
            // Ensure fields are explicitly set
            bottomMenu.isSearchTabShow = bottomMenu.isSearchTabShow !== undefined ? bottomMenu.isSearchTabShow : true;
            bottomMenu.isDownloadTabShow = bottomMenu.isDownloadTabShow !== undefined ? bottomMenu.isDownloadTabShow : true;
            bottomMenu.isPlayerTabShow = bottomMenu.isPlayerTabShow !== undefined ? bottomMenu.isPlayerTabShow : true;
            await bottomMenu.save();
            console.log('✅ Updated existing BottomMenuConfig in DB:');
        }

        console.log(JSON.stringify(bottomMenu, null, 2));

        await mongoose.disconnect();
        console.log('🎉 Done!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error updating BottomMenuConfig:', err);
        process.exit(1);
    }
};

updateTabs();
