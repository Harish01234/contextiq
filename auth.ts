import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { createAccessControl } from "better-auth/plugins/access";
import {
  adminAc,
  defaultStatements,
} from "better-auth/plugins/admin/access";
import { admin } from "better-auth/plugins";
import { prisma } from "@/src/lib/prisma";

const ac = createAccessControl(defaultStatements);

const userRole = ac.newRole({ user: [], session: [] });
const adminRole = ac.newRole({ ...adminAc.statements });

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.role === "admin") {
            return { data: user };
          }

          return { data: { ...user, role: "user" } };
        },
      },
    },
  },
  plugins: [
    admin({
      ac,
      roles: {
        user: userRole,
        admin: adminRole,
      },
      defaultRole: "user",
      adminRoles: ["admin"],
    }),
    nextCookies(),
  ],
});
