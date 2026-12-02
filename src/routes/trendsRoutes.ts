import { Router } from 'express';
import { getMarketTrends, getProTips } from '../controllers/trendsController.js';

const router = Router();

router.get('/market', getMarketTrends);
router.get('/tips', getProTips);

export default router;
