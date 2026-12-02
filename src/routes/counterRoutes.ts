import { Router } from 'express';
import { getCounter, updateCounter, deleteCounter } from '../controllers/counterController.js';
const router = Router();

router.get('/', getCounter);

router.post('/', updateCounter);
router.delete('/', deleteCounter);

export default router;
