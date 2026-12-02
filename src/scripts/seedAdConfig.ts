import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import TrafficRule from '../models/TrafficRule.js';
import StepManagement from '../models/StepManagement.js';
import BottomMenuConfig from '../models/BottomMenuConfig.js';
import MainScreenConfig from '../models/MainScreenConfig.js';

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const seedFreshConfig = async () => {
    try {
        const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/xvddownloaderplay';
        await mongoose.connect(mongoURI);
        console.log('📦 Connected to MongoDB:', mongoURI);

        // ─────────────────────────────────────────────────────────────
        // 1. SEED TABLE 1: StepManagement (Special steps management)
        // ─────────────────────────────────────────────────────────────
        await StepManagement.deleteMany({});
        const freshStepManagement = await StepManagement.create({
            isLauncherShow: true,
            isCountryShow: true,
            isLanguageShow: true,
            isAgeShow: true,
            isGenderShow: true,
            isWatchCategoryShow: true,
            isCategoryShow: true,
            isProfileNameShow: true,
            isAgeRangeShow: true,
            isMediaInterestsShow: true,
            isDownloadGoalShow: true,
            isPreferredSearchShow: true,
            isDefaultQualityShow: true,
            isStreamingFavouritesShow: true,
            isFavouriteWebsitesShow: true,

            showStepBannerAd: true,
            stepBannerCctCount: 2,
            stepBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],

            stepCctCount: 2,
            stepCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],

            backCctCount: 2,
            backCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
        });
        console.log('✅ TABLE 1 (stepmanagements) seeded successfully:\n', JSON.stringify(freshStepManagement, null, 2));

        // ─────────────────────────────────────────────────────────────
        // 2. SEED TABLE 2: BottomMenuConfig (Below 5 menu in main screen)
        // ─────────────────────────────────────────────────────────────
        await BottomMenuConfig.deleteMany({});
        const freshBottomMenu = await BottomMenuConfig.create({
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
        console.log('✅ TABLE 2 (bottommenuconfigs) seeded successfully:\n', JSON.stringify(freshBottomMenu, null, 2));

        // ─────────────────────────────────────────────────────────────
        // 3. SEED TABLE 3: MainScreenConfig (Main screen banners & UI)
        // ─────────────────────────────────────────────────────────────
        await MainScreenConfig.deleteMany({});
        const freshMainScreen = await MainScreenConfig.create({
            adsShow: true,
            isHomeBannerShow: true,
            isPlayerBannerShow: true,
            isDownloadBannerShow: true,

            homeBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
            playerBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
            downloadBannerCctUrls: ['https://thekidswear.in/', 'https://thekidswear.in/'],
            bannerCctCount: 2,

            bannerImageUrl: '',
            bannerImageUrls: [],
            bannerTitle: 'Ultra Fast Video Downloader',
            bannerSubtitle: 'Download videos in 4K & 1080p high speed',
            bannerButtonText: 'OPEN',

            // Example Download 3 Images (Can be updated directly from DB)
            isExampleDownloadShow: true,
            exampleImage1: 'https://picsum.photos/seed/tiktok1/200/350',
            exampleImage2: 'https://picsum.photos/seed/short1/200/350',
            exampleImage3: 'https://picsum.photos/seed/xclip/200/350',
            exampleThumbnails: [
                'https://picsum.photos/seed/tiktok1/200/350',
                'https://picsum.photos/seed/short1/200/350',
                'https://picsum.photos/seed/xclip/200/350',
            ],
        });
        console.log('✅ TABLE 3 (mainscreenconfigs) seeded successfully:\n', JSON.stringify(freshMainScreen, null, 2));

        // Ensure TrafficRules have default sources with adsShow: true
        const defaultSources = ['unknown', 'organic', 'sideload', 'playstore', 'google_ads', 'facebook_ads'];
        for (const source of defaultSources) {
            await TrafficRule.findOneAndUpdate(
                { source },
                { source, adsShow: true },
                { upsert: true, new: true }
            );
        }
        console.log('✅ Default TrafficRules seeded (adsShow: true).');

        await mongoose.disconnect();
        console.log('🎉 Database seeding complete!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding failed:', err);
        process.exit(1);
    }
};

seedFreshConfig();
