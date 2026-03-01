import { Response } from 'express';
import { z } from 'zod';
import * as slotService from '../services/slotService';
import { AuthRequest } from '../middlewares/auth';

const slotSchema = z.object({
  date: z.string().transform((val) => new Date(val)),
  time: z.string().transform((val) => new Date(val)), // For SQLite, we just use full DateTimes
  status: z.enum(['available', 'booked']).optional().default('available'),
});

export const createSlot = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const validated = slotSchema.parse(req.body);
    const slot = await slotService.createSlot({ ...validated, tenantId });
    res.status(201).json(slot);
  } catch (error: any) {
    if (error instanceof z.ZodError) return res.status(400).json({ errors: error.issues });
    res.status(500).json({ message: error.message });
  }
};

export const getSlots = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const slots = await slotService.getSlots(tenantId);
    res.json(slots);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSlot = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const success = await slotService.deleteSlot(req.params.id as string, tenantId);
    if (!success) return res.status(404).json({ message: 'Slot not found' });
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
