import prisma from '../config/prisma';
import { hashPassword } from '../utils/auth';

export const getUsers = async (tenantId: string) => {
  return prisma.user.findMany({
    where: { tenantId },
    select: {
      id: true,
      username: true,
      role: true,
      tenantId: true,
      createdAt: true,
    },
  });
};

export const createUser = async (data: any) => {
  const passwordHash = await hashPassword(data.password);
  
  // Check if username globally exists (since we have a unique constraint on username in our schema)
  const existing = await prisma.user.findUnique({ where: { username: data.username } });
  if (existing) throw new Error('Username already exists');

  const user = await prisma.user.create({
    data: {
      username: data.username,
      passwordHash,
      role: data.role,
      tenantId: data.tenantId,
    },
  });

  return { id: user.id, username: user.username, role: user.role, tenantId: user.tenantId };
};

export const deleteUser = async (id: string, tenantId: string) => {
  const result = await prisma.user.deleteMany({
    where: { id, tenantId },
  });
  return result.count > 0;
};
