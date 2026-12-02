import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { admin } from "better-auth/plugins"

import { db, mongoClient } from "@/lib/mongodb"
import { ADMIN_ROLE, DEFAULT_ROLE } from "@/lib/roles"

export const auth = betterAuth({
  appName: "Railway Express",
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db, {
    client: mongoClient,
    usePlural: true,
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      phone: {
        type: "string",
        required: true,
        input: true,
      },
    },
  },
  plugins: [
    admin({
      // Every new account starts as a passenger. Only an admin can change it
      // later through the admin plugin's set-role endpoint.
      defaultRole: DEFAULT_ROLE,
      adminRoles: [ADMIN_ROLE],
    }),
  ],
})
