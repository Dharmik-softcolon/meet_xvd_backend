import { type Request, type Response, type NextFunction } from 'express';
import TrafficRule from '../models/TrafficRule.js';
import DeviceConfig from '../models/DeviceConfig.js';
import StepManagement from '../models/StepManagement.js';
import BottomMenuConfig from '../models/BottomMenuConfig.js';
import MainScreenConfig from '../models/MainScreenConfig.js';


/**
 * Parse UTM parameters from referrer string
 * e.g., "utm_source=adsense&utm_medium=cpc&utm_campaign=rbx_launch"
 */
const parseReferrer = (referrer: string): Record<string, string> => {
    const params: Record<string, string> = {};
    if (!referrer) return params;

    try {
        const parts = referrer.split('&');
        for (const part of parts) {
            const [key, value] = part.split('=');
            if (key && value) {
                params[decodeURIComponent(key.trim())] = decodeURIComponent(value.trim());
            }
        }
    } catch (error) {
        // Invalid referrer format — return empty
    }
    return params;
};

/**
 * Determine the install source from installer + referrer
 */
const detectSource = (installer: string, referrer: string, referrerParsed: Record<string, string>): string => {
    const utmSource = (referrerParsed['utm_source'] || '').toLowerCase();
    const utmMedium = (referrerParsed['utm_medium'] || '').toLowerCase();

    // 1. Check referrer UTM params first (highest priority)
    if (utmSource.includes('adsense') || utmSource.includes('google') && utmMedium === 'cpc') {
        return 'adsense';
    }

    if (utmSource.includes('facebook') || utmSource.includes('fb') || utmSource.includes('meta')) {
        return 'facebook_ads';
    }

    if (utmSource.includes('google') && (utmMedium === 'cpc' || utmMedium === 'display')) {
        return 'google_ads';
    }

    // 2. If referrer has utm_source but doesn't match known sources
    if (utmSource) {
        return utmSource; // Use raw source value
    }

    // 3. Check installer package name
    const installerLower = (installer || '').toLowerCase();

    if (installerLower === 'com.android.vending') {
        return 'playstore'; // Direct Play Store install (no referrer campaign)
    }

    if (installerLower === 'com.facebook.katana' || installerLower === 'com.facebook.orca') {
        return 'facebook_ads';
    }

    if (installerLower === '' || installerLower === 'null' || installerLower === 'com.android.packageinstaller' || installerLower === 'com.google.android.packageinstaller') {
        return 'sideload';
    }

    // 4. Fallback
    return 'unknown';
};

// Helper to normalize URL fields into clean string[]
const normalizeUrls = (val: any) => {
    if (val === undefined || val === null) return undefined;
    if (Array.isArray(val)) {
        return val.map(String).map(s => s.trim()).filter(Boolean);
    }
    if (typeof val === 'string') {
        const parts = val.split(/[,\n]/).map(s => s.trim()).filter(Boolean);
        return parts.length > 0 ? parts : [val.trim()];
    }
    return [];
};

/**
 * Get or initialize the 3 separate configuration models:
 * 1. StepManagement (Table 1)
 * 2. BottomMenuConfig (Table 2)
 * 3. MainScreenConfig (Table 3)
 */
export const getOrInitThreeConfigs = async () => {
    let [stepManagement, bottomMenuConfig, mainScreenConfig] = await Promise.all([
        StepManagement.findOne(),
        BottomMenuConfig.findOne(),
        MainScreenConfig.findOne(),
    ]);

    if (!stepManagement) {
        stepManagement = await StepManagement.create({});
    }

    if (!bottomMenuConfig) {
        bottomMenuConfig = await BottomMenuConfig.create({});
    }

    if (!mainScreenConfig) {
        mainScreenConfig = await MainScreenConfig.create({});
    }

    return { stepManagement, bottomMenuConfig, mainScreenConfig };
};

/**
 * POST /api/app/source
 * Receive device install source, determine app config, return decision
 */
const checkIsFromAd = (src: string) => src.includes('ad') || src.includes('facebook') || src.includes('google');

export const reportSource = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { deviceId, installer, referrer } = req.body;

        if (!deviceId) {
            return res.status(400).json({
                success: false,
                message: 'deviceId is required',
            });
        }

        const ipAddress =
            (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() ||
            req.socket?.remoteAddress ||
            '';

        // Check if we already have a config for this device
        const existingConfig = await DeviceConfig.findOne({ deviceId });
        const { stepManagement, bottomMenuConfig, mainScreenConfig } = await getOrInitThreeConfigs();
        const combinedAdConfig = {
            ...mainScreenConfig.toObject(),
            ...stepManagement.toObject(),
            ...bottomMenuConfig.toObject(),
        };

        if (existingConfig) {
            // Update lastSeen and return cached decision
            existingConfig.lastSeen = new Date();
            existingConfig.ipAddress = ipAddress;
            await existingConfig.save();

            // Re-check traffic rule in case admin changed it (Config comes from rule, not stored in DeviceConfig)
            const rule = await TrafficRule.findOne({
                source: existingConfig.detectedSource
            });
            const fallbackRule = rule ? null : await TrafficRule.findOne({ source: 'unknown' });
            const activeRule = rule || fallbackRule;
            
            const ruleAdsShow = activeRule ? activeRule.adsShow : true;
            const adsShow = (mainScreenConfig.adsShow === false) ? false : ruleAdsShow;

            return res.json({
                success: true,
                data: {
                    source: existingConfig.detectedSource,
                    stepManagement,
                    bottomMenuConfig,
                    mainScreenConfig,
                    adConfig: combinedAdConfig,
                    isFromAd: checkIsFromAd(existingConfig.detectedSource),
                    adsShow,
                    cached: true,
                },
            });
        }

        // New device — detect source
        const referrerParsed = parseReferrer(referrer || '');
        const detectedSource = detectSource(installer || '', referrer || '', referrerParsed);

        // Look up traffic rule
        let rule = await TrafficRule.findOne({
            source: detectedSource
        });

        // If no specific rule found, try 'unknown' fallback
        if (!rule) {
            rule = await TrafficRule.findOne({
                source: 'unknown',
            });
        }

        const ruleAdsShow = rule ? rule.adsShow : true;
        const adsShow = (mainScreenConfig.adsShow === false) ? false : ruleAdsShow;

        // Determine if this is an ad-driven install
        const isFromAd = checkIsFromAd(detectedSource);

        // Save device config (TrafficRule handles adsShow)
        await DeviceConfig.create({
            deviceId,
            installer: installer || '',
            referrer: referrer || '',
            referrerParsed,
            detectedSource,
            isFromAd,
            ipAddress,
        });

        console.log(`📱 New device registered: ${deviceId} | Source: ${detectedSource} | Ads: ${adsShow}`);

        return res.status(201).json({
            success: true,
            data: {
                source: detectedSource,
                stepManagement,
                bottomMenuConfig,
                mainScreenConfig,
                adConfig: combinedAdConfig,
                isFromAd,
                adsShow,
                cached: false,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/app/config/:deviceId
 * Get cached app config for a device (fast lookup)
 */
export const getDeviceConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { deviceId } = req.params;

        if (!deviceId) {
            return res.status(400).json({
                success: false,
                message: 'deviceId is required',
            });
        }

        const config = await DeviceConfig.findOne({ deviceId });
        const { stepManagement, bottomMenuConfig, mainScreenConfig } = await getOrInitThreeConfigs();
        const combinedAdConfig = {
            ...mainScreenConfig.toObject(),
            ...stepManagement.toObject(),
            ...bottomMenuConfig.toObject(),
        };

        if (!config) {
            // No config yet — return safe defaults
            return res.json({
                success: true,
                data: {
                    source: 'unknown',
                    isFromAd: false,
                    stepManagement,
                    bottomMenuConfig,
                    mainScreenConfig,
                    adConfig: combinedAdConfig,
                    adsShow: mainScreenConfig.adsShow,
                    cached: false,
                },
            });
        }

        // Update lastSeen
        config.lastSeen = new Date();
        await config.save();

        // Config comes from TrafficRule, not stored in DeviceConfig
        const rule = await TrafficRule.findOne({
            source: config.detectedSource
        });
        const fallbackRule = rule ? null : await TrafficRule.findOne({ source: 'unknown' });
        const activeRule = rule || fallbackRule;
        
        const ruleAdsShow = activeRule ? activeRule.adsShow : true;
        const adsShow = (mainScreenConfig.adsShow === false) ? false : ruleAdsShow;

        return res.json({
            success: true,
            data: {
                source: config.detectedSource,
                stepManagement,
                bottomMenuConfig,
                mainScreenConfig,
                adConfig: combinedAdConfig,
                isFromAd: checkIsFromAd(config.detectedSource),
                adsShow,
                cached: true,
            },
        });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/app/rules
 * Get all traffic rules (admin)
 */
export const getTrafficRules = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const rules = await TrafficRule.find({});
        return res.json({ success: true, data: rules });
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /api/app/rules/:source
 * Update a traffic rule (admin)
 */
export const updateTrafficRule = async ( req: Request<{ source: string }>, res: Response, next: NextFunction) => {
    try {
        const { source } = req.params;

        const { adsShow } = req.body;

        const rule = await TrafficRule.findOneAndUpdate(
            { source: source.toLowerCase() },
            {
                
                
                
                
                ...(adsShow !== undefined && { adsShow }),
                
            },
            { new: true, upsert: true }
        );

        console.log(`📝 Traffic rule updated: ${source} | Ads: ${rule.adsShow}`);

        return res.json({ success: true, data: rule });
    } catch (error) {
        next(error);
    }
};

/**
 * GET /api/app/devices
 * Get all registered devices with their configs (admin/analytics)
 */
export const getAllDevices = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { page = 1, limit = 50 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);

        const devices = await DeviceConfig.find({})
            .sort({ lastSeen: -1 })
            .skip(skip)
            .limit(Number(limit));

        const total = await DeviceConfig.countDocuments();

        const sourceBreakdown = await DeviceConfig.aggregate([
            { $group: { _id: '$detectedSource', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
        ]);

        return res.json({
            success: true,
            data: {
                devices,
                total,
                page: Number(page),
                totalPages: Math.ceil(total / Number(limit)),
                sourceBreakdown,
            },
        });
    } catch (error) {
        next(error);
    }
};


/**
 * GET /api/app/ad-config
 * Compatibility endpoint: Returns combined data from the 3 tables
 */
export const getAdConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { stepManagement, bottomMenuConfig, mainScreenConfig } = await getOrInitThreeConfigs();
        const combined = {
            ...mainScreenConfig.toObject(),
            ...stepManagement.toObject(),
            ...bottomMenuConfig.toObject(),
        };
        return res.json({ success: true, data: combined });
    } catch (error) {
        next(error);
    }
};

/**
 * PUT /api/app/ad-config
 * Compatibility endpoint: Updates fields across the 3 dedicated tables
 */
export const updateAdConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const updateData: any = { ...req.body };
        const { stepManagement, bottomMenuConfig, mainScreenConfig } = await getOrInitThreeConfigs();

        // 1. Update StepManagement fields
        const stepFields = [
            'isLauncherShow', 'isCountryShow', 'isLanguageShow', 'isAgeShow', 'isGenderShow',
            'isWatchCategoryShow', 'isCategoryShow', 'isProfileNameShow', 'isAgeRangeShow',
            'isMediaInterestsShow', 'isDownloadGoalShow', 'isPreferredSearchShow',
            'isDefaultQualityShow', 'isStreamingFavouritesShow', 'isFavouriteWebsitesShow',
            'showStepBannerAd', 'stepBannerCctCount', 'stepBannerCctUrls', 'stepCctCount', 'stepCctUrls',
            'backCctCount', 'backCctUrls'
        ];
        const stepUpdate: any = {};
        for (const f of stepFields) {
            if (updateData[f] !== undefined) stepUpdate[f] = updateData[f];
        }
        if (updateData.stepBannerCctUrls) stepUpdate.stepBannerCctUrls = normalizeUrls(updateData.stepBannerCctUrls);
        if (updateData.stepCctUrls) stepUpdate.stepCctUrls = normalizeUrls(updateData.stepCctUrls);
        if (updateData.stepCctCount !== undefined) stepUpdate.stepCctCount = Number(updateData.stepCctCount);
        if (updateData.stepBannerCctCount !== undefined) stepUpdate.stepBannerCctCount = Number(updateData.stepBannerCctCount);
        if (updateData.backCctUrls !== undefined) stepUpdate.backCctUrls = normalizeUrls(updateData.backCctUrls);
        if (updateData.backCctCount !== undefined) stepUpdate.backCctCount = Number(updateData.backCctCount);
        if (Object.keys(stepUpdate).length > 0) {
            Object.assign(stepManagement, stepUpdate);
            await stepManagement.save();
        }

        // 2. Update BottomMenuConfig fields
        const menuFields = [
            'homeCctCount', 'homeCctUrls',
            'isSearchTabShow', 'searchCctCount', 'searchCctUrls',
            
            'isDownloadTabShow', 'downloadCctCount', 'downloadCctUrls',
            'isPlayerTabShow', 'playerCctCount', 'playerCctUrls'
        ];
        // Handle alias field names
        if (updateData.isSearchShow !== undefined && updateData.isSearchTabShow === undefined) updateData.isSearchTabShow = updateData.isSearchShow;
        if (updateData.isDownloadShow !== undefined && updateData.isDownloadTabShow === undefined) updateData.isDownloadTabShow = updateData.isDownloadShow;
        if (updateData.isPlayerShow !== undefined && updateData.isPlayerTabShow === undefined) updateData.isPlayerTabShow = updateData.isPlayerShow;

        const menuUpdate: any = {};
        for (const f of menuFields) {
            if (updateData[f] !== undefined) menuUpdate[f] = updateData[f];
        }
        if (updateData.homeCctCount !== undefined) menuUpdate.homeCctCount = Number(updateData.homeCctCount);
        if (updateData.searchCctCount !== undefined) menuUpdate.searchCctCount = Number(updateData.searchCctCount);
        if (updateData.downloadCctCount !== undefined) menuUpdate.downloadCctCount = Number(updateData.downloadCctCount);
        if (updateData.playerCctCount !== undefined) menuUpdate.playerCctCount = Number(updateData.playerCctCount);

        if (updateData.homeCctUrls) menuUpdate.homeCctUrls = normalizeUrls(updateData.homeCctUrls);
        if (updateData.searchCctUrls) menuUpdate.searchCctUrls = normalizeUrls(updateData.searchCctUrls);
        if (updateData.downloadCctUrls) menuUpdate.downloadCctUrls = normalizeUrls(updateData.downloadCctUrls);
        if (updateData.playerCctUrls) menuUpdate.playerCctUrls = normalizeUrls(updateData.playerCctUrls);
        if (Object.keys(menuUpdate).length > 0) {
            Object.assign(bottomMenuConfig, menuUpdate);
            await bottomMenuConfig.save();
        }

        // 3. Update MainScreenConfig fields
        const mainFields = [
            'adsShow', 'isHomeBannerShow', 'isPlayerBannerShow', 'isDownloadBannerShow',
            'homeBannerCctUrls', 'playerBannerCctUrls',
            'downloadBannerCctUrls', 'bannerCctCount',
            'bannerImageUrl', 'bannerTitle', 'bannerSubtitle', 'bannerButtonText'
        ];
        const mainUpdate: any = {};
        for (const f of mainFields) {
            if (updateData[f] !== undefined) mainUpdate[f] = updateData[f];
        }
        if (updateData.homeBannerCctUrls) mainUpdate.homeBannerCctUrls = normalizeUrls(updateData.homeBannerCctUrls);
        if (updateData.playerBannerCctUrls) mainUpdate.playerBannerCctUrls = normalizeUrls(updateData.playerBannerCctUrls);
        if (updateData.downloadBannerCctUrls) mainUpdate.downloadBannerCctUrls = normalizeUrls(updateData.downloadBannerCctUrls);
        if (updateData.bannerCctCount !== undefined) mainUpdate.bannerCctCount = Number(updateData.bannerCctCount);
        if (Object.keys(mainUpdate).length > 0) {
            Object.assign(mainScreenConfig, mainUpdate);
            await mainScreenConfig.save();
        }

        const combined = {
            ...mainScreenConfig.toObject(),
            ...stepManagement.toObject(),
            ...bottomMenuConfig.toObject(),
        };
        console.log('📝 Configs updated across 3 tables:', updateData);
        return res.json({ success: true, data: combined });
    } catch (error) {
        next(error);
    }
};

/**
 * ─────────────────────────────────────────────────────────────
 * TABLE 1: STEP MANAGEMENT (Onboarding Steps & Step CCTs)
 * ─────────────────────────────────────────────────────────────
 */
export const getStepManagement = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { stepManagement } = await getOrInitThreeConfigs();
        return res.json({ success: true, data: stepManagement });
    } catch (error) {
        next(error);
    }
};

export const updateStepManagement = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const updateData: any = { ...req.body };
        if (updateData.stepBannerCctUrls !== undefined) {
            updateData.stepBannerCctUrls = normalizeUrls(updateData.stepBannerCctUrls);
        }
        if (updateData.stepCctUrls !== undefined) {
            updateData.stepCctUrls = normalizeUrls(updateData.stepCctUrls);
        }
        if (updateData.stepCctCount !== undefined) {
            updateData.stepCctCount = Number(updateData.stepCctCount);
        }
        if (updateData.stepBannerCctCount !== undefined) {
            updateData.stepBannerCctCount = Number(updateData.stepBannerCctCount);
        }
        if (updateData.backCctUrls !== undefined) {
            updateData.backCctUrls = normalizeUrls(updateData.backCctUrls);
        }
        if (updateData.backCctCount !== undefined) {
            updateData.backCctCount = Number(updateData.backCctCount);
        }

        let config = await StepManagement.findOne();
        if (!config) {
            config = await StepManagement.create(updateData);
        } else {
            Object.assign(config, updateData);
            await config.save();
        }

        console.log('📝 StepManagement updated in DB:', updateData);
        return res.json({ success: true, data: config });
    } catch (error) {
        next(error);
    }
};

/**
 * ─────────────────────────────────────────────────────────────
 * TABLE 2: BOTTOM MENU CONFIG (5 Menu Items in Main Screen)
 * ─────────────────────────────────────────────────────────────
 */
export const getBottomMenuConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { bottomMenuConfig } = await getOrInitThreeConfigs();
        return res.json({ success: true, data: bottomMenuConfig });
    } catch (error) {
        next(error);
    }
};

export const updateBottomMenuConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const updateData: any = { ...req.body };
        if (updateData.isSearchShow !== undefined && updateData.isSearchTabShow === undefined) updateData.isSearchTabShow = updateData.isSearchShow;
        if (updateData.isDownloadShow !== undefined && updateData.isDownloadTabShow === undefined) updateData.isDownloadTabShow = updateData.isDownloadShow;
        if (updateData.isPlayerShow !== undefined && updateData.isPlayerTabShow === undefined) updateData.isPlayerTabShow = updateData.isPlayerShow;

        if (updateData.homeCctCount !== undefined) updateData.homeCctCount = Number(updateData.homeCctCount);
        if (updateData.searchCctCount !== undefined) updateData.searchCctCount = Number(updateData.searchCctCount);
        if (updateData.downloadCctCount !== undefined) updateData.downloadCctCount = Number(updateData.downloadCctCount);
        if (updateData.playerCctCount !== undefined) updateData.playerCctCount = Number(updateData.playerCctCount);

        if (updateData.homeCctUrls !== undefined) updateData.homeCctUrls = normalizeUrls(updateData.homeCctUrls);
        if (updateData.searchCctUrls !== undefined) updateData.searchCctUrls = normalizeUrls(updateData.searchCctUrls);
        if (updateData.downloadCctUrls !== undefined) updateData.downloadCctUrls = normalizeUrls(updateData.downloadCctUrls);
        if (updateData.playerCctUrls !== undefined) updateData.playerCctUrls = normalizeUrls(updateData.playerCctUrls);

        let config = await BottomMenuConfig.findOne();
        if (!config) {
            config = await BottomMenuConfig.create(updateData);
        } else {
            Object.assign(config, updateData);
            await config.save();
        }

        console.log('📝 BottomMenuConfig updated in DB:', updateData);
        return res.json({ success: true, data: config });
    } catch (error) {
        next(error);
    }
};

/**
 * ─────────────────────────────────────────────────────────────
 * TABLE 3: MAIN SCREEN CONFIG (Main Screen Banners & Custom UI)
 * ─────────────────────────────────────────────────────────────
 */
export const getMainScreenConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { mainScreenConfig } = await getOrInitThreeConfigs();
        return res.json({ success: true, data: mainScreenConfig });
    } catch (error) {
        next(error);
    }
};

export const updateMainScreenConfig = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const updateData: any = { ...req.body };
        if (updateData.homeBannerCctUrls !== undefined) updateData.homeBannerCctUrls = normalizeUrls(updateData.homeBannerCctUrls);
        if (updateData.playerBannerCctUrls !== undefined) updateData.playerBannerCctUrls = normalizeUrls(updateData.playerBannerCctUrls);
        if (updateData.downloadBannerCctUrls !== undefined) updateData.downloadBannerCctUrls = normalizeUrls(updateData.downloadBannerCctUrls);
        if (updateData.bannerCctCount !== undefined) updateData.bannerCctCount = Number(updateData.bannerCctCount);

        let config = await MainScreenConfig.findOne();
        if (!config) {
            config = await MainScreenConfig.create(updateData);
        } else {
            Object.assign(config, updateData);
            await config.save();
        }

        console.log('📝 MainScreenConfig updated in DB:', updateData);
        return res.json({ success: true, data: config });
    } catch (error) {
        next(error);
    }
};
