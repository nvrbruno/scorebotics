import { AccountStatus, UserRole } from "@prisma/client";

export interface CreateUserDTO {
  email: string;
  password?: string;
  role: UserRole;
  status?: AccountStatus;
  invitedById?: string;
  inviteToken?: string;
  inviteSentAt?: Date;
  inviteExpiresAt?: Date;
}

export interface InviteUserDTO {
  email: string;
  role: UserRole;
  invitedById: string;
}

export interface UpdateUserDTO {
  name?: string;
  email?: string;
  status?: AccountStatus;
}

export interface UpdateUserPasswordDTO {
  currentPassword: string;
  newPassword: string;
}

export interface AcceptInviteDTO {
  inviteToken: string;
  password: string;
}

export interface UserResponseDTO {
  id: string;
  email: string;
  role: UserRole;
  status: AccountStatus;
  createdAt: Date;
}