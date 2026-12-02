import { z } from "zod";

const email = z
    .string({ message: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email address");

export const registerSchema = z.object({
    name: z
        .string({ message: "Name is required" })
        .trim()
        .min(1, "Name is required"),

    email,

    password: z
        .string({ message: "Password is required" })
        .min(6, "Password must be at least 6 characters")
        .max(72, "Password must be at most 72 characters")
});

export const loginSchema = z.object({
    email,
    password: z
        .string({ message: "Password is required" })
        .min(1, "Password is required")
});