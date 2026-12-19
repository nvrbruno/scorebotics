import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await argon2.hash(process.env.SEED_ADMIN_PASSWORD!);
  const email = process.env.SEED_ADMIN_EMAIL!;

  const user = await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      passwordHash,
      role: "admin",
      status: "active",
    },
  });

  await prisma.administrator.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      name: "Admin Master",
    },
  });

  console.log("Admin seeded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());