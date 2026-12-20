import { prisma } from "../configs/prisma";
import type { Prisma, User } from "@prisma/client";
import { IUserRepository } from "../interfaces/userRepository.interface";
import { UpdateUserDTO } from "../dto/user.dto";

export class UserRepository implements IUserRepository {
  create(data: Prisma.UserUncheckedCreateInput): Promise<User> {
    return prisma.user.create({ data });
  }

  findAll(): Promise<User[]> {
    return prisma.user.findMany();
  }

  findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  findByInviteTokenHash(hash: string): Promise<User | null> {
    return prisma.user.findUnique({
      where: { inviteToken: hash },
    });
  }

  update(id: string, data: UpdateUserDTO): Promise<User> {
    return prisma.user.update({
      where: { id },
      data,
    });
  }

  updatePassword(id: string, passwordHash: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { passwordHash },
    });
  }

  completeInvite(id: string, passwordHash: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: {
        passwordHash,
        status: "active",
        inviteToken: null,
        inviteSentAt: null,
        inviteExpiresAt: null,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.user.delete({
      where: { id },
    });
  }
}