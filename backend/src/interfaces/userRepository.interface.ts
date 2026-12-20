import type { Prisma, User } from "@prisma/client";
import { UpdateUserDTO } from "../dto/user.dto";

export interface IUserRepository {
  create(data: Prisma.UserUncheckedCreateInput): Promise<User>;
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findByInviteTokenHash(hash: string): Promise<User | null>;
  update(id: string, data: UpdateUserDTO): Promise<User>;
  updatePassword(id: string, passwordHash: string): Promise<User>;
  completeInvite(id: string, passwordHash: string): Promise<User>;
  delete(id: string): Promise<void>;
}