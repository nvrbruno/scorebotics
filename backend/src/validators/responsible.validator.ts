import { z } from "zod";

function isValidCpf(cpf: string): boolean {
  if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  const digit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += Number(cpf[i]) * (length + 1 - i);
    }
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

const cpfSchema = z
  .string()
  .transform((value) => value.replace(/\D/g, ""))
  .refine(isValidCpf, "Invalid CPF");

const phoneSchema = z
  .string()
  .transform((value) => value.replace(/\D/g, ""))
  .refine((value) => /^\d{10,11}$/.test(value), "Invalid phone");

const passwordSchema = (label: string) =>
  z
    .string()
    .min(8, `${label} must be at least 8 characters`)
    .max(72, `${label} must be at most 72 characters`) // argon2 byte limit
    .regex(/[a-z]/, `${label} must contain at least one lowercase letter`)
    .regex(/[A-Z]/, `${label} must contain at least one uppercase letter`)
    .regex(/[0-9]/, `${label} must contain at least one number`);

// Validates payload for creating a Responsible
export const createResponsibleSchema = z.object({
  name: z.string().min(1, "Name is required").max(150),
  email: z.string().email("Invalid email").max(150),
  password: passwordSchema("Password"),
  cpf: cpfSchema,
  phone: phoneSchema.optional(),
});

// Validates payload for updating a Responsible's profile (all fields optional)
export const updateResponsibleSchema = z.object({
  name: z.string().min(1).max(150).optional(),
  email: z.string().email("Invalid email").max(150).optional(),
  phone: phoneSchema.optional(),
});

// Validates payload for updating a Responsible's password
export const updateResponsiblePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: passwordSchema("New password"),
});

// Validates payload for responsible login
export const loginResponsibleSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});
