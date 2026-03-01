import { Router } from 'express';
import authRoutes from './auth';
import tenantRoutes from './tenant';
import leadRoutes from './lead';
import slotRoutes from './slot';
import userRoutes from './user';
import webhookRoutes from './webhook';
import analyticsRoutes from './analytics';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tenants', tenantRoutes);
router.use('/users', userRoutes);
router.use('/leads', leadRoutes);
router.use('/slots', slotRoutes);
router.use('/webhooks', webhookRoutes);
router.use('/analytics', analyticsRoutes);

export default router;
