import { prisma } from "../configs/prisma";
import {
  IResponsibleRepository,
  ResponsibleWithUser,
  CreateResponsibleData,
  UpdateResponsibleData,
} from "../interfaces/responsibleRepository.interface";

export class ResponsibleRepository implements IResponsibleRepository {
  create(data: CreateResponsibleData): Promise<ResponsibleWithUser> {
    return prisma.responsible.create({
      data: {
        name: data.name,
        cpfEncrypted: data.cpfEncrypted,
        cpfHash: data.cpfHash,
        phoneEncrypted: data.phoneEncrypted,
        user: {
          create: {
            email: data.email,
            passwordHash: data.passwordHash,
            role: "responsible",
            status: "active",
          },
        },
      },
      include: { user: true },
    });
  }

  findAll(): Promise<ResponsibleWithUser[]> {
    return prisma.responsible.findMany({ include: { user: true } });
  }

  findById(id: string): Promise<ResponsibleWithUser | null> {
    return prisma.responsible.findUnique({ where: { id }, include: { user: true } });
  }

  async findByEmail(email: string): Promise<ResponsibleWithUser | null> {
    const user = await prisma.user.findUnique({
      where: { email },
      include: { responsible: true },
    });

    if (!user?.responsible) {
      return null;
    }

    return { ...user.responsible, user };
  }

  findByCpfHash(cpfHash: string): Promise<ResponsibleWithUser | null> {
    return prisma.responsible.findUnique({ where: { cpfHash }, include: { user: true } });
  }

  update(id: string, data: UpdateResponsibleData): Promise<ResponsibleWithUser> {
    return prisma.responsible.update({
      where: { id },
      data: {
        name: data.name,
        phoneEncrypted: data.phoneEncrypted,
        user: data.email ? { update: { email: data.email } } : undefined,
      },
      include: { user: true },
    });
  }

  async updatePassword(id: string, passwordHash: string): Promise<ResponsibleWithUser> {
    const responsible = await prisma.responsible.findUniqueOrThrow({ where: { id } });
    await prisma.user.update({ where: { id: responsible.userId }, data: { passwordHash } });
    return prisma.responsible.findUniqueOrThrow({ where: { id }, include: { user: true } });
  }

  async delete(id: string): Promise<void> {
    const responsible = await prisma.responsible.findUnique({ where: { id } });
    if (!responsible) {
      return;
    }
    await prisma.user.delete({ where: { id: responsible.userId } });
  }
}
