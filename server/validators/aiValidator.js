import { z } from "zod";

export const suggestTasksSchema = z.object({
    goal: z
        .string({ required_error: "Goal is required" })
        .trim()
        .min(3, "Goal must be at least 3 characters")
        .max(500, "Goal must be at most 500 characters")
});

// accepts only real calendar dates written as YYYY-MM-DD (rejects 2026-13-45, 2026-02-30, 03-12-2026)
const isRealDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

export const generateDailyPlanSchema = z.object({
    date: z
        .string()
        .trim()
        .refine(isRealDate, "Date must be a valid date in YYYY-MM-DD format")
});

// chatbot: one new message plus the last few turns of the conversation
export const chatSchema = z.object({
    message: z
        .string()
        .trim()
        .min(1, "Message is required")
        .max(2000, "Message must be at most 2000 characters"),
    history: z
        .array(
            z.object({
                role: z.enum(["user", "assistant"]),
                content: z
                    .string()
                    .trim()
                    .min(1, "History message cannot be empty")
                    .max(4000, "History message must be at most 4000 characters")
            })
        )
        .max(10, "History can contain at most 10 messages")
        .default([])
});