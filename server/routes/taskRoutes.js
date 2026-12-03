import express from "express";
import { validate } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import { createTaskSchema, updateTaskSchema } from "../validators/taskValidator.js";
import {
    createTask,
    getTasks,
    updateTask,
    deleteTask,
    getDashboardStats
} from "../controllers/taskController.js";

const router = express.Router();

// every task route requires a valid JWT
router.use(protect);

// CREATE
router.post("/createTask", validate(createTaskSchema), createTask);

// READ
router.get("/getTasks", getTasks);

// DASHBOARD
router.get("/dashboard", getDashboardStats);

// UPDATE
router.patch("/updateTask/:id", validate(updateTaskSchema), updateTask);

// DELETE
router.delete("/:id", deleteTask);

export default router;
