import prisma from '../config/prisma';
import { getIO } from '../socket';
import { qualifyLead } from './aiService';

const safeEmit = (tenantId: string, event: string, data: any) => {
  try {
    const io = getIO();
    io.to(`tenant:${tenantId}`).emit(event, data);
  } catch (error) {
    console.warn('Socket.io not initialized or error emitting event', error);
  }
};

export const createLead = async (data: any) => {
  const lead = await prisma.lead.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email,
      intent: data.intent,
      status: data.status,
      tenantId: data.tenantId,
    },
  });

  safeEmit(data.tenantId, 'lead:created', lead);
  
  // Trigger AI Qualification asynchronously
  qualifyLead(lead.id, data.tenantId).catch(console.error);

  return lead;
};

export const getLeads = async (tenantId: string) => {
  return prisma.lead.findMany({
    where: { tenantId },
    orderBy: { createdAt: 'desc' },
  });
};

export const getLeadById = async (id: string, tenantId: string) => {
  return prisma.lead.findFirst({
    where: { id, tenantId },
  });
};

export const updateLead = async (id: string, data: any, tenantId: string) => {
  await prisma.lead.updateMany({
    where: { id, tenantId },
    data,
  });
  const lead = await prisma.lead.findFirst({
    where: { id, tenantId },
  });
  
  if (lead) {
    safeEmit(tenantId, 'lead:updated', lead);
  }
  return lead;
};

export const deleteLead = async (id: string, tenantId: string) => {
  const result = await prisma.lead.deleteMany({
    where: { id, tenantId },
  });
  
  if (result.count > 0) {
    safeEmit(tenantId, 'lead:deleted', id);
  }
  return result.count > 0;
};
