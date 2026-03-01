import prisma from '../config/prisma';
import { hashPassword, comparePassword, generateToken } from '../utils/auth';

export const registerTenantAndOwner = async (data: any) => {
  const { username, password, businessName, retellApiKey } = data;

  const passwordHash = await hashPassword(password);

  return prisma.$transaction(async (tx) => {
    // Check if user already exists
    const existing = await tx.user.findUnique({ where: { username } });
    if (existing) {
      throw new Error('Username already exists');
    }

    const tenant = await tx.tenant.create({
      data: {
        businessName,
        retellApiKey,
      },
    });

    const user = await tx.user.create({
      data: {
        username,
        passwordHash,
        role: 'owner', // Default role for registering user
        tenantId: tenant.id,
      },
    });

    const token = generateToken({
      id: user.id,
      username: user.username,
      role: user.role,
      tenantId: user.tenantId,
    });

    return { token, user: { id: user.id, username: user.username, role: user.role, tenantId: user.tenantId, businessName: tenant.businessName } };
  });
};

export const login = async (username: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { username },
    include: { tenant: true },
  });

  if (!user) return null;

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) return null;

  const token = generateToken({
    id: user.id,
    username: user.username,
    role: user.role,
    tenantId: user.tenantId,
  });

  return {
    token,
    user: { id: user.id, username: user.username, role: user.role, tenantId: user.tenantId, businessName: user.tenant.businessName },
    tenant: { id: user.tenant.id, businessName: user.tenant.businessName },
  };
};
