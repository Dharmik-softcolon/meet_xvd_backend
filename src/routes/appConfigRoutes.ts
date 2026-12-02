import { Router } from 'express';
import {
    reportSource,
    getDeviceConfig,
    getTrafficRules,
    updateTrafficRule,
    getAllDevices,
    getAdConfig,
    updateAdConfig,
    getStepManagement,
    updateStepManagement,
    getBottomMenuConfig,
    updateBottomMenuConfig,
    getMainScreenConfig,
    updateMainScreenConfig,
} from '../controllers/appConfigController.js';

const router = Router();

// POST /api/app/source — frontend reports install source, backend returns app decision
router.post('/source', reportSource);

// GET /api/app/config/:deviceId — get cached app config for device
router.get('/config/:deviceId', getDeviceConfig);

// GET /api/app/rules — get all traffic rules (admin)
router.get('/rules', getTrafficRules);

// PUT /api/app/rules/:source — update a traffic rule (admin)
router.put('/rules/:source', updateTrafficRule);

// GET /api/app/devices — get all registered devices (admin)
router.get('/devices', getAllDevices);

// ── TABLE 1: Step Management (Onboarding steps & step CCTs) ──
router.get('/step-management', getStepManagement);
router.put('/step-management', updateStepManagement);

// ── TABLE 2: Bottom 5 Menu Tabs (Main screen navigation CCTs) ──
router.get('/bottom-menu', getBottomMenuConfig);
router.put('/bottom-menu', updateBottomMenuConfig);

// ── TABLE 3: Main Screen Config (Banners & UI after steps) ──
router.get('/main-screen', getMainScreenConfig);
router.put('/main-screen', updateMainScreenConfig);

// Legacy combined AdConfig endpoints (for full backwards compatibility)
router.get('/ad-config', getAdConfig);
router.put('/ad-config', updateAdConfig);

export default router;
