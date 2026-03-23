import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

export { prisma };

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  trustedOrigins: (
    process.env.TRUSTED_ORIGINS || "http://192.168.1.194:4321"
  ).split(","),
  user: {
    additionalFields: {
      avatarId: {
        type: "number",
        required: false,
        defaultValue: 1,
        input: false,
      },
      lastConnection: {
        type: "date",
        required: false,
        defaultValue: () => new Date(),
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await prisma.playerStats.create({
            data: { idUser: user.id },
          });
        },
      },
    },
  },
});
