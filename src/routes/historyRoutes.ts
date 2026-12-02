import { Router } from 'express';
import { saveHistory, getHistory, deleteHistory } from '../controllers/historyController.js';
const router = Router();

router.post('/', saveHistory);

router.get('/', getHistory);
router.delete('/', deleteHistory);

export default router;
