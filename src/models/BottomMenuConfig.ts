import mongoose, { Schema, type Document } from 'mongoose';

export interface IBottomMenuConfig extends Document {
    // 1. Home / Browser Tab
    homeCctCount: number;
    homeCctUrls: string[];

    // 2. Search Tab
    isSearchTabShow: boolean;
    searchCctCount: number;
    searchCctUrls: string[];

    // 4. Download Tab
    isDownloadTabShow: boolean;
    downloadCctCount: number;
    downloadCctUrls: string[];

    // 5. Player Tab
    isPlayerTabShow: boolean;
    playerCctCount: number;
    playerCctUrls: string[];
}

const bottomMenuConfigSchema = new Schema<IBottomMenuConfig>(
    {
        // 1. Home / Browser Tab
        homeCctCount: { type: Number, default: 2 },
        homeCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/'],
        },

        // 2. Search Tab
        isSearchTabShow: { type: Boolean, default: true },
        searchCctCount: { type: Number, default: 2 },
        searchCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/'],
        },

        // 4. Download Tab
        isDownloadTabShow: { type: Boolean, default: true },
        downloadCctCount: { type: Number, default: 2 },
        downloadCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/'],
        },

        // 5. Player Tab
        isPlayerTabShow: { type: Boolean, default: true },
        playerCctCount: { type: Number, default: 2 },
        playerCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/'],
        },
    },
    {
        timestamps: true,
        collection: 'bottommenuconfigs',
    }
);

export default mongoose.model<IBottomMenuConfig>('BottomMenuConfig', bottomMenuConfigSchema);
