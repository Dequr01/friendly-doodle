import { Response } from 'express';
import { z } from 'zod';
import * as leadService from '../services/leadService';
import { AuthRequest } from '../middlewares/auth';

const leadSchema = z.object({
  name: z.string(),
  phone: z.string(),
  email: z.string().email(),
  intent: z.string().optional(),
  status: z.enum(['pending', 'booked', 'cancelled']).optional().default('pending'),
});

export const createLead = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const validated = leadSchema.parse(req.body);
    const lead = await leadService.createLead({ ...validated, tenantId });
    res.status(201).json(lead);
  } catch (error: any) {
    if (error instanceof z.ZodError) return res.status(400).json({ errors: error.issues });
    res.status(500).json({ message: error.message });
  }
};

export const getLeads = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const leads = await leadService.getLeads(tenantId);
    res.json(leads);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getLead = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const lead = await leadService.getLeadById(req.params.id as string, tenantId);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateLead = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const validated = leadSchema.partial().parse(req.body);
    const lead = await leadService.updateLead(req.params.id as string, validated, tenantId);
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (error: any) {
    if (error instanceof z.ZodError) return res.status(400).json({ errors: error.issues });
    res.status(500).json({ message: error.message });
  }
};

export const deleteLead = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const success = await leadService.deleteLead(req.params.id as string, tenantId);
    if (!success) return res.status(404).json({ message: 'Lead not found' });
    res.status(204).send();
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
