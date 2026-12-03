import Task from "../models/Task.js";
import {
    generateTasksFromGoal,
    generateDailyPlan,
    generateChatReply,
    isTemporaryAiError,
    AiResponseError
} from "../services/aiService.js";

const MAX_TASKS_FOR_PLAN = 100;
const MAX_TASKS_FOR_CHAT = 100;

export const suggestTasks = async (req, res) => {
    try {
        const tasks = await generateTasksFromGoal(req.body.goal);

        res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });
    } catch (error) {
        console.error("Gemini error:", error.message);

        if (isTemporaryAiError(error)) {
            return res.status(503).json({
                success: false,
                message: "The AI service is busy right now. Please try again in a moment."
            });
        }

        res.status(502).json({
            success: false,
            message: "AI service could not generate tasks. Please try again."
        });
    }
};

// DAILY PLAN: recommendations only, nothing is created, updated or deleted
export const createDailyPlan = async (req, res) => {
    // 1. only the logged-in user's open tasks
    let tasks;
    try {
        tasks = await Task.find({
            user: req.user._id,
            status: { $in: ["Pending", "In Progress"] }
        })
            .select("title description priority status dueDate")
            .sort({ createdAt: 1 })
            .limit(MAX_TASKS_FOR_PLAN)
            .lean();
    } catch (error) {
        console.error("Daily plan - task fetch error:", error.message);
        return res.status(500).json({ success: false, message: "Could not load your tasks" });
    }

    // 2. ask Gemini for the plan
    try {
        const data = await generateDailyPlan(tasks, req.body.date);

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Daily plan - Gemini error:", error.message);

        if (isTemporaryAiError(error)) {
            return res.status(503).json({
                success: false,
                message: "The AI service is busy right now. Please try again in a moment."
            });
        }

        if (error instanceof AiResponseError) {
            return res.status(502).json({
                success: false,
                message: "The AI returned an invalid plan. Please try again."
            });
        }

        res.status(502).json({
            success: false,
            message: "AI service could not generate the daily plan. Please try again."
        });
    }
};

// CHATBOT: read-only, answers from the logged-in user's tasks and general knowledge
export const chat = async (req, res) => {
    const { message, history = [] } = req.body;

    // 1. only the logged-in user's tasks (open tasks + completed count), read-only
    let openTasks;
    let completedCount;
    try {
        [openTasks, completedCount] = await Promise.all([
            Task.find({
                user: req.user._id,
                status: { $in: ["Pending", "In Progress"] }
            })
                .select("title description priority status dueDate")
                .sort({ createdAt: 1 })
                .limit(MAX_TASKS_FOR_CHAT + 1) // one extra tells us if the list was cut off
                .lean(),
            Task.countDocuments({ user: req.user._id, status: "Completed" })
        ]);
    } catch (error) {
        console.error("Chat - task fetch error:", error.message);
        return res.status(500).json({ success: false, message: "Could not load your tasks" });
    }

    const truncated = openTasks.length > MAX_TASKS_FOR_CHAT;
    if (truncated) openTasks.pop();

    // 2. ask Gemini
    try {
        const data = await generateChatReply({
            message,
            history,
            openTasks,
            completedCount,
            truncated
        });

        res.status(200).json({ success: true, data });
    } catch (error) {
        console.error("Chat - Gemini error:", error.message);

        if (isTemporaryAiError(error)) {
            return res.status(503).json({
                success: false,
                message: "The AI service is busy right now. Please try again in a moment."
            });
        }

        if (error instanceof AiResponseError) {
            return res.status(502).json({
                success: false,
                message: "The AI returned an invalid response. Please try again."
            });
        }

        res.status(502).json({
            success: false,
            message: "AI service could not generate a reply. Please try again."
        });
    }
};