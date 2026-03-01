import { Request, Response } from 'express';
import { z } from 'zod';
import * as authService from '../services/authService';
import { AuthRequest } from '../middlewares/auth';

const registerSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
  businessName: z.string().min(2),
  retellApiKey: z.string().optional().default(''),
});

const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const register = async (req: Request, res: Response) => {
  try {
    const validated = registerSchema.parse(req.body);
    const result = await authService.registerTenantAndOwner(validated);
    res.status(201).json(result);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.issues });
    }
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validated = loginSchema.parse(req.body);
    const result = await authService.login(validated.username, validated.password);
    if (!result) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    res.json(result);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ errors: error.issues });
    }
    res.status(500).json({ message: error.message });
  }
};

export const getMe = (req: AuthRequest, res: Response) => {
  res.json({ user: req.user });
};
