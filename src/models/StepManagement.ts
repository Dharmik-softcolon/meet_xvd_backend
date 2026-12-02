import mongoose, { Schema, type Document } from 'mongoose';

export interface IStepManagement extends Document {
    // Onboarding Step Visibility Toggles (all default true)
    isLauncherShow: boolean;
    isCountryShow: boolean;
    isLanguageShow: boolean;
    isAgeShow: boolean;
    isGenderShow: boolean;
    isWatchCategoryShow: boolean;
    isCategoryShow: boolean;
    isProfileNameShow: boolean;
    isAgeRangeShow: boolean;
    isMediaInterestsShow: boolean;
    isDownloadGoalShow: boolean;
    isPreferredSearchShow: boolean;
    isDefaultQualityShow: boolean;
    isStreamingFavouritesShow: boolean;
    isFavouriteWebsitesShow: boolean;

    // Step Banner Configuration
    showStepBannerAd: boolean;
    stepBannerCctCount: number;
    stepBannerCctUrls: string[];

    // Step Button CCT Configuration (0 = none, 1 = 1 random, 2 = 2 sequential, 3 = 3 sequential...)
    stepCctCount: number;
    stepCctUrls: string[];

    // Full App Back Button CCT Configuration (0 = disabled, 1 = 1 random tab, 2 = 2 sequential tabs, etc.)
    backCctCount: number;
    backCctUrls: string[];
}

const stepManagementSchema = new Schema<IStepManagement>(
    {
        // Onboarding Step Visibility Toggles
        isLauncherShow: { type: Boolean, default: true },
        isCountryShow: { type: Boolean, default: true },
        isLanguageShow: { type: Boolean, default: true },
        isAgeShow: { type: Boolean, default: true },
        isGenderShow: { type: Boolean, default: true },
        isWatchCategoryShow: { type: Boolean, default: true },
        isCategoryShow: { type: Boolean, default: true },
        isProfileNameShow: { type: Boolean, default: true },
        isAgeRangeShow: { type: Boolean, default: true },
        isMediaInterestsShow: { type: Boolean, default: true },
        isDownloadGoalShow: { type: Boolean, default: true },
        isPreferredSearchShow: { type: Boolean, default: true },
        isDefaultQualityShow: { type: Boolean, default: true },
        isStreamingFavouritesShow: { type: Boolean, default: true },
        isFavouriteWebsitesShow: { type: Boolean, default: true },

        // Step Banner Configuration
        showStepBannerAd: { type: Boolean, default: true },
        stepBannerCctCount: { type: Number, default: 2 },
        stepBannerCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/', 'https://thekidswear.in/'],
        },

        // Step Button CCT Configuration
        stepCctCount: { type: Number, default: 2 },
        stepCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/', 'https://thekidswear.in/'],
        },

        // Full App Back Button CCT Configuration (0 = disabled, 1 = 1 random tab, 2 = 2 sequential tabs, etc.)
        backCctCount: { type: Number, default: 2 },
        backCctUrls: {
            type: [String],
            default: ['https://thekidswear.in/', 'https://thekidswear.in/'],
        },
    },
    {
        timestamps: true,
        collection: 'stepmanagements',
    }
);

export default mongoose.model<IStepManagement>('StepManagement', stepManagementSchema);
