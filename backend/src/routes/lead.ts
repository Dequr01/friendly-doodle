import { Router } from 'express';
import * as leadController from '../controllers/leadController';
import { authenticateToken, authorizeRole } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);

/**
 * @swagger
 * tags:
 *   name: Leads
 *   description: Lead management API
 */

/**
 * @swagger
 * /leads:
 *   get:
 *     summary: Returns the list of all leads
 *     tags: [Leads]
 *     responses:
 *       200:
 *         description: The list of the leads
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   name:
 *                     type: string
 *                   phone:
 *                     type: string
 *                   status:
 *                     type: string
 */
router.get('/', leadController.getLeads);

router.get('/:id', leadController.getLead);

/**
 * @swagger
 * /leads:
 *   post:
 *     summary: Create a new lead
 *     tags: [Leads]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - phone
 *               - email
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       201:
 *         description: The created lead
 */
router.post('/', authorizeRole(['owner', 'admin', 'agent']), leadController.createLead);
router.put('/:id', authorizeRole(['owner', 'admin', 'agent']), leadController.updateLead);
router.delete('/:id', authorizeRole(['owner', 'admin', 'agent']), leadController.deleteLead);

export default router;
