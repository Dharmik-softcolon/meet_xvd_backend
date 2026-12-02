import mongoose, { Schema, type Document } from 'mongoose';

export interface IMainScreenConfig extends Document {
    // Global Ads Toggle
    adsShow: boolean;

    // Screen Banner Display Toggles
    isHomeBannerShow: boolean;
    isPlayerBannerShow: boolean;
    isDownloadBannerShow: boolean;

    // Screen-Specific Custom Banner CCT URLs
    homeBannerCctUrls: string[];
    playerBannerCctUrls: string[];
    downloadBannerCctUrls: string[];
    bannerCctCount: number;

    // Banner Custom UI options (Supports multiple URLs for random banner image on every screen)
    bannerImageUrl?: string;
    bannerImageUrls: string[];
    bannerTitle?: string;
    bannerSubtitle?: string;
    bannerButtonText?: string;

    // Example Download Section
    isExampleDownloadShow: boolean;
    exampleImage1?: string;
    exampleImage2?: string;
    exampleImage3?: string;
    exampleThumbnails: string[];
    exampleVideos: Array<{
        id: string;
        title: string;
        duration: string;
        platform: string;
        thumbnail: string;
        url: string;
    }>;
}

const mainScreenConfigSchema = new Schema<IMainScreenConfig>(
    {
        // Global Ads Toggle
        adsShow: { type: Boolean, default: true },

        // Screen Banner Display Toggles
        isHomeBannerShow: { type: Boolean, default: true },
        isPlayerBannerShow: { type: Boolean, default: true },
        isDownloadBannerShow: { type: Boolean, default: true },

        // Screen-Specific Custom Banner CCT URLs
        homeBannerCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/', 'https://thekidswear.in/'],
        },
        playerBannerCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/', 'https://thekidswear.in/'],
        },
        downloadBannerCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/', 'https://thekidswear.in/'],
        },
        bannerCctCount: { type: Number, default: 2 },

        // Banner Custom UI options (Supports multiple URLs for random banner image on every screen)
        bannerImageUrl: { type: String, default: '' },
        bannerImageUrls: {
            type: [String],
            default: [],
        },
        bannerTitle: { type: String, default: 'Ultra Fast Video Downloader' },
        bannerSubtitle: { type: String, default: 'Download videos in 4K & 1080p high speed' },
        bannerButtonText: { type: String, default: 'OPEN' },

        // Example Download Section (Can be updated directly in DB)
        isExampleDownloadShow: { type: Boolean, default: true },
        exampleImage1: { type: String, default: 'https://picsum.photos/seed/tiktok1/200/350' },
        exampleImage2: { type: String, default: 'https://picsum.photos/seed/short1/200/350' },
        exampleImage3: { type: String, default: 'https://picsum.photos/seed/xclip/200/350' },
        exampleThumbnails: {
            type: [String],
            default: [
                'https://picsum.photos/seed/tiktok1/200/350',
                'https://picsum.photos/seed/short1/200/350',
                'https://picsum.photos/seed/xclip/200/350',
            ],
        },
        exampleVideos: {
            type: [
                {
                    id: { type: String, default: '1' },
                    title: { type: String, default: 'Sample TikTok' },
                    duration: { type: String, default: '00:13' },
                    platform: { type: String, default: 'TikTok' },
                    thumbnail: { type: String, default: 'https://picsum.photos/seed/tiktok1/200/350' },
                    url: {
                        type: String,
                        default:
                            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                    },
                },
                {
                    id: { type: String, default: '2' },
                    title: { type: String, default: 'Sample Short' },
                    duration: { type: String, default: '00:15' },
                    platform: { type: String, default: 'YouTube' },
                    thumbnail: { type: String, default: 'https://picsum.photos/seed/short1/200/350' },
                    url: {
                        type: String,
                        default:
                            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                    },
                },
                {
                    id: { type: String, default: '3' },
                    title: { type: String, default: 'Sample Clip' },
                    duration: { type: String, default: '00:10' },
                    platform: { type: String, default: 'X' },
                    thumbnail: { type: String, default: 'https://picsum.photos/seed/xclip/200/350' },
                    url: {
                        type: String,
                        default:
                            'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
                    },
                },
            ],
            default: [
                {
                    id: '1',
                    title: 'Sample TikTok',
                    duration: '00:13',
                    platform: 'TikTok',
                    thumbnail: 'https://picsum.photos/seed/tiktok1/200/350',
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
                },
                {
                    id: '2',
                    title: 'Sample Short',
                    duration: '00:15',
                    platform: 'YouTube',
                    thumbnail: 'https://picsum.photos/seed/short1/200/350',
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
                },
                {
                    id: '3',
                    title: 'Sample Clip',
                    duration: '00:10',
                    platform: 'X',
                    thumbnail: 'https://picsum.photos/seed/xclip/200/350',
                    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
                },
            ],
        },
    },
    {
        timestamps: true,
        collection: 'mainscreenconfigs',
    }
);

export default mongoose.model<IMainScreenConfig>('MainScreenConfig', mainScreenConfigSchema);
