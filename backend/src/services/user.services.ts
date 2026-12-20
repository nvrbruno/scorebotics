import argon2 from "argon2";
import crypto from "crypto";
import { User } from "@prisma/client";
import {
  AcceptInviteDTO,
  CreateUserDTO,
  InviteUserDTO,
  UpdateUserDTO,
  UpdateUserPasswordDTO,
} from "../dto/user.dto";
import { UserRepository } from "../repositories/user.repository";

const INVITE_TOKEN_BYTES = 32;
const INVITE_EXPIRATION_MS = 7 * 24 * 60 * 60 * 1000;
const JWT_EXPIRATION_SECONDS = 24 * 60 * 60;

const repository = new UserRepository();

function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

function decryptInvitedById(token: string): string {
  const keyValue = process.env.ID_ENCRYPTION_KEY;

  if (!keyValue) {
    throw new Error("ID_ENCRYPTION_KEY is not configured");
  }

  const key = Buffer.from(keyValue, "base64");

  if (key.length !== 32) {
    throw new Error("ID_ENCRYPTION_KEY must contain 32 bytes");
  }

  const encryptedData = Buffer.from(token, "base64url");

  if (encryptedData.length !== 64) {
    throw new Error("Invalid invitedById token");
  }

  const iv = encryptedData.subarray(0, 12);
  const authTag = encryptedData.subarray(12, 28);
  const ciphertext = encryptedData.subarray(28);

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      decrypted,
    )
  ) {
    throw new Error("Invalid invitedById");
  }

  return decrypted;
}

function generateAccessToken(user: User): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const now = Math.floor(Date.now() / 1000);

  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  ).toString("base64url");

  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      sub: user.id,
      role: user.role,
      iat: now,
      exp: now + JWT_EXPIRATION_SECONDS,
    }),
  ).toString("base64url");

  const unsignedToken = `${header}.${payload}`;

  const signature = crypto
    .createHmac("sha256", secret)
    .update(unsignedToken)
    .digest("base64url");

  return `${unsignedToken}.${signature}`;
}

export class UserService {
  async create(data: CreateUserDTO) {
    const { password, invitedById, ...userData } = data;

    const passwordHash = password
      ? await argon2.hash(password)
      : undefined;

    const decryptedInvitedById = invitedById
      ? decryptInvitedById(invitedById)
      : undefined;

    return repository.create({
      ...userData,
      ...(passwordHash && { passwordHash }),
      ...(decryptedInvitedById && {
        invitedById: decryptedInvitedById,
      }),
    });
  }

  async invite(data: InviteUserDTO) {
    const rawToken = crypto.randomBytes(INVITE_TOKEN_BYTES).toString("hex");

    const user = await repository.create({
      email: data.email,
      role: data.role,
      status: "invited",
      invitedById: data.invitedById,
      inviteToken: hashToken(rawToken),
      inviteSentAt: new Date(),
      inviteExpiresAt: new Date(Date.now() + INVITE_EXPIRATION_MS),
    });

    return { user, rawToken };
  }

  async acceptInvite(data: AcceptInviteDTO) {
    const user = await repository.findByInviteTokenHash(
      hashToken(data.inviteToken),
    );

    if (!user) {
      throw new Error("Invalid invite token");
    }

    if (!user.inviteExpiresAt || user.inviteExpiresAt < new Date()) {
      throw new Error("Invite token has expired");
    }

    const passwordHash = await argon2.hash(data.password);

    return repository.completeInvite(user.id, passwordHash);
  }

  findAll() {
    return repository.findAll();
  }

  async findById(id: string) {
    const user = await repository.findById(id);

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }

  async findByEmail(email: string) {
    const user = await repository.findByEmail(email);

    if (!user) {
      throw new Error("User not found");
    }

    return user;
  }

  update(id: string, data: UpdateUserDTO) {
    return repository.update(id, data);
  }

  async updatePassword(id: string, data: UpdateUserPasswordDTO) {
    const user = await this.findById(id);

    if (!user.passwordHash) {
      throw new Error("User does not have a password configured");
    }

    const passwordIsValid = await argon2.verify(
      user.passwordHash,
      data.currentPassword,
    );

    if (!passwordIsValid) {
      throw new Error("Current password is incorrect");
    }

    const newPasswordHash = await argon2.hash(data.newPassword);

    return repository.updatePassword(id, newPasswordHash);
  }

  async login(email: string, password: string) {
    const user = await repository.findByEmail(email);

    if (!user || !user.passwordHash || user.status !== "active") {
      throw new Error("Invalid credentials");
    }

    const passwordIsValid = await argon2.verify(
      user.passwordHash,
      password,
    );

    if (!passwordIsValid) {
      throw new Error("Invalid credentials");
    }

    const token = generateAccessToken(user);

    return { token, user };
  }

  delete(id: string) {
    return repository.delete(id);
  }
}