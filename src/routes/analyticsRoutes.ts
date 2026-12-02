import { Router } from 'express';
import {
    trackEvent,
    trackBatch,
    getDeviceAnalytics,
    getSummary,
} from '../controllers/analyticsController.js';

const router = Router();

// POST /api/analytics/track — track single event
router.post('/track', trackEvent);

// POST /api/analytics/batch — track multiple events
router.post('/batch', trackBatch);

// GET /api/analytics/device/:deviceId — get device history
router.get('/device/:deviceId', getDeviceAnalytics);

// GET /api/analytics/summary — get overall stats
router.get('/summary', getSummary);

export default router;