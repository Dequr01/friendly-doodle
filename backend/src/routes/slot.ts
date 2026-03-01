import { Router } from 'express';
import * as slotController from '../controllers/slotController';
import { authenticateToken, authorizeRole } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);

// All roles can view
router.get('/', slotController.getSlots);

// Only admin/owner/agent can modify
router.post('/', authorizeRole(['owner', 'admin', 'agent']), slotController.createSlot);
router.delete('/:id', authorizeRole(['owner', 'admin', 'agent']), slotController.deleteSlot);

export default router;
