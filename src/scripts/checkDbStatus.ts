import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MainScreenConfig from '../models/MainScreenConfig.js';
import StepManagement from '../models/StepManagement.js';
import BottomMenuConfig from '../models/BottomMenuConfig.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/xvddownloaderplay';

async function checkDb() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('--- CONNECTED TO MONGODB: ' + MONGO_URI + ' ---');

        const mainScreen = await MainScreenConfig.findOne().lean();
        const stepMgmt = await StepManagement.findOne().lean();
        const bottomMenu = await BottomMenuConfig.findOne().lean();

        console.log('\n================ 1. MAIN SCREEN CONFIG (mainscreenconfigs) ================');
        console.log(JSON.stringify(mainScreen, null, 2));

        console.log('\n================ 2. STEP MANAGEMENT (stepmanagements) ====================');
        console.log(JSON.stringify(stepMgmt, null, 2));

        console.log('\n================ 3. BOTTOM MENU CONFIG (bottommenuconfigs) ===============');
        console.log(JSON.stringify(bottomMenu, null, 2));

        await mongoose.disconnect();
    } catch (err) {
        console.error('Error reading MongoDB:', err);
        process.exit(1);
    }
}

checkDb();
