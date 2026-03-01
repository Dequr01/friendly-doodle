import prisma from '../config/prisma';

export const getTenantById = async (id: string) => {
  return prisma.tenant.findUnique({
    where: { id },
  });
};

export const updateTenant = async (id: string, data: any) => {
  return prisma.tenant.update({
    where: { id },
    data,
  });
};
