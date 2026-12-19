import { prisma } from "../configs/prisma";
import { IAdminRepository, AdminWithUser } from "../interfaces/adminRepository.interface";
import { UpdateAdminDTO } from "../dto/admin.dto";

export class AdminRepository implements IAdminRepository {
  create(data: { name: string; email: string; passwordHash: string }): Promise<AdminWithUser> {
    return prisma.administrator.create({
      data: {
        name: data.name,
        user: {
          create: {
            email: data.email,
            passwordHash: data.passwordHash,
            role: "admin",
            status: "active",
          },
        },
      },
      include: { user: true },
    });
  }

  findAll(): Promise<AdminWithUser[]> {
    return prisma.administrator.findMany({ include: { user: true } });
  }

  findById(id: string): Promise<AdminWithUser | null> {
    return prisma.administrator.findUnique({ where: { id }, include: { user: true } });
  }

  async findByEmail(email: string): Promise<AdminWithUser | null> {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { administrator: true },
    });

    if (!user?.administrator) {
      return null;
    }

    return { ...user.administrator, user };
  }

  update(id: string, data: UpdateAdminDTO): Promise<AdminWithUser> {
    return prisma.administrator.update({
      where: { id },
      data: {
        name: data.name,
        user: data.email ? { update: { email: data.email } } : undefined,
      },
      include: { user: true },
    });
  }

  async updatePassword(id: string, passwordHash: string): Promise<AdminWithUser> {
    const admin = await prisma.administrator.findUniqueOrThrow({ where: { id } });
    await prisma.user.update({ where: { id: admin.userId }, data: { passwordHash } });
    return prisma.administrator.findUniqueOrThrow({ where: { id }, include: { user: true } });
  }

  async delete(id: string): Promise<void> {
    const admin = await prisma.administrator.findUnique({ where: { id } });
    if (!admin) {
      return;
    }
    await prisma.user.delete({ where: { id: admin.userId } });
  }
}