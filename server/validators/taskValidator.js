import { z } from "zod";

const dateString = z
    .string()
    .refine((val) => !Number.isNaN(Date.parse(val)), "Invalid date");

export const createTaskSchema = z.object({
    title: z
        .string({ message: "Title is required" })
        .trim()
        .min(1, "Title is required"),

    description: z.string().optional(),

    priority: z.enum(["Low", "Medium", "High"]).optional(),

    dueDate: dateString.optional()
});

// Partial update: every field optional, plus status. At least one field needed.
export const updateTaskSchema = createTaskSchema
    .extend({
        status: z.enum(["Pending", "In Progress", "Completed"])
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
        message: "At least one field is required to update"
    });