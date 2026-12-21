import crypto from "crypto";

// Deterministic keyed hash (64 hex chars) for unique lookups
export function hashValue(value: string): string {
  const secret = process.env.CPF_HASH_SECRET;

  if (!secret) {
    throw new Error("CPF_HASH_SECRET is not set.");
  }

  return crypto.createHmac("sha256", secret).update(value).digest("hex");
}
