import Task from "../models/Task.js";
import { suggestTaskDetails, getTaskInsights } from "../services/aiService.js";

const handleError = (res, error) => {
    const status = error.statusCode ?? 502;
    const message = error.statusCode ? error.message : "AI request failed";
    if (!error.statusCode) console.error("AI error:", error.message);
    res.status(status).json({ success: false, message });
};

// POST /api/ai/suggest
export const suggestTask = async (req, res) => {
    try {
        const data = await suggestTaskDetails(req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        handleError(res, error);
    }
};

// GET /api/ai/insights
export const taskInsights = async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user._id, status: { $ne: "Completed" } })
            .select("title status priority dueDate -_id")
            .sort({ dueDate: 1 })
            .limit(30)
            .lean();

        if (tasks.length === 0) {
            return res.status(200).json({
                success: true,
                data: { summary: "You have no open tasks.", focusFirst: [] }
            });
        }

        const data = await getTaskInsights(tasks);
        res.status(200).json({ success: true, data });
    } catch (error) {
        handleError(res, error);
    }
};