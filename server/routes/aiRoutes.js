import express from "express";
import { validate } from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
// import { suggestTaskSchema } from "../validators/aiValidator.js";
import { suggestTask, taskInsights } from "../controllers/aiController.js";

const router = express.Router();

router.use(protect);

router.post("/suggest", validate(suggestTaskSchema), suggestTask);
router.get("/insights", taskInsights);

export default router;
