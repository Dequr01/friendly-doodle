import prisma from '../config/prisma';
import { getIO } from '../socket';

const safeEmit = (tenantId: string, event: string, data: any) => {
  try {
    const io = getIO();
    io.to(`tenant:${tenantId}`).emit(event, data);
  } catch (error) {
    // Socket not initialized in tests, ignore
  }
};

export const createSlot = async (data: any) => {
  const slot = await prisma.slot.create({
    data: {
      date: data.date,
      time: data.time,
      status: data.status,
      tenantId: data.tenantId,
    },
  });
  
  safeEmit(data.tenantId, 'slot:created', slot);
  return slot;
};

export const getSlots = async (tenantId: string) => {
  return prisma.slot.findMany({
    where: { tenantId },
    orderBy: { date: 'asc' },
  });
};

export const deleteSlot = async (id: string, tenantId: string) => {
  const result = await prisma.slot.deleteMany({
    where: { id, tenantId },
  });
  
  if (result.count > 0) {
    safeEmit(tenantId, 'slot:deleted', id);
  }
  
  return result.count > 0;
};
