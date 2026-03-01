import { Router } from 'express';
import * as webhookController from '../controllers/webhookController';

const router = Router();

router.post('/retell', webhookController.handleRetellWebhook);

export default router;
