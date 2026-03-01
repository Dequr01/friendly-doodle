import { Response } from 'express';
import { z } from 'zod';
import * as userService from '../services/userService';
import { AuthRequest } from '../middlewares/auth';

const userCreateSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
  role: z.enum(['admin', 'owner', 'agent', 'viewer']),
});

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const users = await userService.getUsers(tenantId);
    res.json(users);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const validated = userCreateSchema.parse(req.body);
    const user = await userService.createUser({ ...validated, tenantId });
    res.status(201).json(user);
  } catch (error: any) {
    if (error instanceof z.ZodError) return res.status(400).json({ errors: error.issues });
    res.status(500).json({ message: error.message });
  }
};

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const success = await userService.deleteUser(req.params.id as string, tenantId);
    if (!success) return res.status(404).json({ message: 'User not found' });
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
