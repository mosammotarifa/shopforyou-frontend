import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { db, mongoClient } from "@/lib/mongodb";
import { validateBangladeshPhone } from "@/lib/validation";

export type UserRole = "customer" | "seller";

const phoneInputValidator = {
  "~standard": {
    version: 1 as const,
    vendor: "shopforyou",
    validate(value: unknown) {
      if (value === undefined || value === null || value === "") {
        return { value };
      }
      if (typeof value !== "string") {
        return {
          issues: [{ message: "Phone number must be a string." }],
        };
      }
      const check = validateBangladeshPhone(value);
      if (check.valid) {
        return { value: check.normalized };
      }
      return {
        issues: [
          {
            message:
              check.error ||
              "Phone number must start with 01 followed by 9 digits (3rd digit cannot be 1 or 2).",
          },
        ],
      };
    },
  },
};

const roleInputValidator = {
  "~standard": {
    version: 1 as const,
    vendor: "shopforyou",
    validate(value: unknown) {
      if (value === "customer" || value === "seller") {
        return { value };
      }
      return {
        issues: [{ message: "Role must be either customer or seller." }],
      };
    },
  },
};

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: ["customer", "seller"],
        required: true,
        defaultValue: "customer",
        input: true,
        validator: {
          input: roleInputValidator,
        },
      },
      phone: {
        type: "string",
        required: false,
        input: true,
        validator: {
          input: phoneInputValidator,
        },
      },
    },
  },
  plugins: [nextCookies()],
});
