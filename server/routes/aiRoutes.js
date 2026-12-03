import express from "express";
import { validate } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import { suggestTasksSchema, generateDailyPlanSchema, chatSchema } from "../validators/aiValidator.js";
import { suggestTasks, createDailyPlan, chat } from "../controllers/aiController.js";

const router = express.Router();

// AI routes require a valid JWT (also protects your Gemini quota)
router.use(protect);

router.post("/suggest-tasks", validate(suggestTasksSchema), suggestTasks);

router.post("/generate-daily-plan", validate(generateDailyPlanSchema), createDailyPlan);

router.post("/chat", validate(chatSchema), chat);

export default router;