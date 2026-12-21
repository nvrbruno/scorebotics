import { Responsible, User } from "@prisma/client";

export type ResponsibleWithUser = Responsible & { user: User };

export interface CreateResponsibleData {
  name: string;
  email: string;
  passwordHash: string;
  cpfEncrypted: string;
  cpfHash: string;
  phoneEncrypted?: string;
}

export interface UpdateResponsibleData {
  name?: string;
  email?: string;
  phoneEncrypted?: string;
}

export interface IResponsibleRepository {
  create(data: CreateResponsibleData): Promise<ResponsibleWithUser>;
  findAll(): Promise<ResponsibleWithUser[]>;
  findById(id: string): Promise<ResponsibleWithUser | null>;
  findByEmail(email: string): Promise<ResponsibleWithUser | null>;
  findByCpfHash(cpfHash: string): Promise<ResponsibleWithUser | null>;
  update(id: string, data: UpdateResponsibleData): Promise<ResponsibleWithUser>;
  updatePassword(id: string, passwordHash: string): Promise<ResponsibleWithUser>;
  delete(id: string): Promise<void>;
}
