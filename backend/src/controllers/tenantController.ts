import { Response } from 'express';
import { z } from 'zod';
import * as tenantService from '../services/tenantService';
import { AuthRequest } from '../middlewares/auth';

const tenantUpdateSchema = z.object({
  businessName: z.string().optional(),
  retellApiKey: z.string().optional(),
  retellAgentId: z.string().optional(),
  theme: z.string().optional(),
});

export const getTenant = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const tenant = await tenantService.getTenantById(tenantId);
    if (!tenant) return res.status(404).json({ message: 'Tenant not found' });
    res.json(tenant);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTenant = async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    const validated = tenantUpdateSchema.parse(req.body);
    const tenant = await tenantService.updateTenant(tenantId, validated);
    res.json(tenant);
  } catch (error: any) {
    if (error instanceof z.ZodError) return res.status(400).json({ errors: error.issues });
    res.status(500).json({ message: error.message });
  }
};
