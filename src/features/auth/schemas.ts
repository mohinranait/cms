import { z } from "zod";

const email = z.email("Enter a valid email").trim().toLowerCase();

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});
