import { Administrator, User } from "@prisma/client";
import { UpdateAdminDTO } from "../dto/admin.dto";

export type AdminWithUser = Administrator & { user: User };

export interface IAdminRepository {
  create(data: { name: string; email: string; passwordHash: string }): Promise<AdminWithUser>;
  findAll(): Promise<AdminWithUser[]>;
  findById(id: string): Promise<AdminWithUser | null>;
  findByEmail(email: string): Promise<AdminWithUser | null>;
  update(id: string, data: UpdateAdminDTO): Promise<AdminWithUser>;
  updatePassword(id: string, passwordHash: string): Promise<AdminWithUser>;
  delete(id: string): Promise<void>;
}