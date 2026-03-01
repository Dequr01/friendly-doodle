import { Router } from 'express';
import * as userController from '../controllers/userController';
import { authenticateToken, authorizeRole } from '../middlewares/auth';

const router = Router();

router.use(authenticateToken);

router.get('/', userController.getUsers);
router.post('/', authorizeRole(['owner', 'admin']), userController.createUser);
router.delete('/:id', authorizeRole(['owner', 'admin']), userController.deleteUser);

export default router;
