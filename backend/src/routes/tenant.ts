import { Router } from 'express';
import * as tenantController from '../controllers/tenantController';
import { authenticateToken, authorizeRole } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);

router.get('/me', tenantController.getTenant);
router.put('/me', authorizeRole(['owner', 'admin']), tenantController.updateTenant);

export default router;
