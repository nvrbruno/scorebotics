import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { ResponsibleRepository } from "../repositories/responsible.repository";
import { CreateResponsibleDTO, UpdateResponsibleDTO } from "../dto/responsible.dto";
import { UpdateResponsibleData } from "../interfaces/responsibleRepository.interface";
import { encodeId } from "../utils/idCrypto";
import { hashValue } from "../utils/hash";

const repository = new ResponsibleRepository();

export class ResponsibleService {
  async create(dto: CreateResponsibleDTO) {
    const existingEmail = await repository.findByEmail(dto.email);
    if (existingEmail) {
      throw new Error("Email already in use.");
    }

    const cpfHash = hashValue(dto.cpf);
    const existingCpf = await repository.findByCpfHash(cpfHash);
    if (existingCpf) {
      throw new Error("CPF already in use.");
    }

    const passwordHash = await argon2.hash(dto.password);

    return repository.create({
      name: dto.name,
      email: dto.email,
      passwordHash,
      cpfEncrypted: encodeId(dto.cpf),
      cpfHash,
      phoneEncrypted: dto.phone ? encodeId(dto.phone) : undefined,
    });
  }

  findAll() {
    return repository.findAll();
  }

  async findById(id: string) {
    const responsible = await repository.findById(id);
    if (!responsible) {
      throw new Error("Responsible not found.");
    }
    return responsible;
  }

  async findByEmail(email: string) {
    const responsible = await repository.findByEmail(email);
    if (!responsible) {
      throw new Error("Responsible not found.");
    }
    return responsible;
  }

  async update(id: string, dto: UpdateResponsibleDTO) {
    if (dto.email) {
      const existing = await repository.findByEmail(dto.email);
      if (existing && existing.id !== id) {
        throw new Error("Email already in use.");
      }
    }

    const data: UpdateResponsibleData = {
      name: dto.name,
      email: dto.email,
      phoneEncrypted: dto.phone ? encodeId(dto.phone) : undefined,
    };

    return repository.update(id, data);
  }

  async updatePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ) {
    const responsible = await repository.findById(id);
    if (!responsible || !responsible.user.passwordHash) {
      throw new Error("Invalid credentials.");
    }

    const isCurrentValid = await argon2.verify(
      responsible.user.passwordHash,
      currentPassword,
    );
    if (!isCurrentValid) {
      throw new Error("Invalid credentials.");
    }

    const newPasswordHash = await argon2.hash(newPassword);
    return repository.updatePassword(id, newPasswordHash);
  }

  delete(id: string) {
    return repository.delete(id);
  }

  async login(email: string, password: string) {
    const responsible = await repository.findByEmail(email);
    if (
      !responsible ||
      !responsible.user.passwordHash ||
      responsible.user.status !== "active"
    ) {
      throw new Error("Invalid credentials.");
    }

    const isValid = await argon2.verify(responsible.user.passwordHash, password);
    if (!isValid) {
      throw new Error("Invalid credentials.");
    }

    const token = jwt.sign(
      { sub: responsible.user.id, role: "responsible" },
      process.env.JWT_SECRET!,
      { expiresIn: "7d" },
    );

    return { token, responsible };
  }
}
