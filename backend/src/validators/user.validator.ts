import { AccountStatus, UserRole } from "@prisma/client";
import { z } from "zod";

export const createUserSchema = z.object({
  email: z.string().email("Invalid email").max(150),

  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),

  role: z.enum(UserRole, {
    error: () => "Invalid role",
  }),

  invitedById: z
    .string()
    .length(86, "Invalid invitedById token")
    .regex(/^[A-Za-z0-9_-]+$/, "Invalid invitedById token")
    .optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  email: z.string().email("Invalid email").max(150).optional(),
  status: z.enum(AccountStatus).optional(),
});

export const updateUserPasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),

  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(72, "New password must be at most 72 characters")
    .regex(/[a-z]/, "New password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "New password must contain at least one uppercase letter")
    .regex(/[0-9]/, "New password must contain at least one number"),
});

export const loginUserSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});