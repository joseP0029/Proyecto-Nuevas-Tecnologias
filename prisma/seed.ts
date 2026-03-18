import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@sgcce.edu" },
    update: {},
    create: {
      email: "admin@sgcce.edu",
      name: "Administrador Principal",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  const committee = await prisma.user.upsert({
    where: { email: "comite@sgcce.edu" },
    update: {},
    create: {
      email: "comite@sgcce.edu",
      name: "Docente Comité",
      password: hashedPassword,
      role: "COMMITTEE",
    },
  });

  console.log("Seed completado.");
  console.log({ admin, committee });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
