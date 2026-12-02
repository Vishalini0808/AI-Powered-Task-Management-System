import mongoose from "mongoose";
import Task from "../models/Task.js";

const invalidId = (res) =>
    res.status(400).json({ success: false, message: "Invalid task id" });

const notFound = (res) =>
    res.status(404).json({ success: false, message: "Task not found" });

// CREATE
export const createTask = async (req, res) => {
    try {
        const { title, description, priority, dueDate } = req.body;

        const task = await Task.create({
            title,
            description,
            priority,
            dueDate,
            user: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// READ (only the logged-in user's tasks)
export const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            data: tasks
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// UPDATE
export const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) return invalidId(res);

        const task = await Task.findOneAndUpdate(
            { _id: id, user: req.user._id },
            req.body,
            { returnDocument: "after", runValidators: true }
        );

        if (!task) return notFound(res);

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE
export const deleteTask = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) return invalidId(res);

        const task = await Task.findOneAndDelete({ _id: id, user: req.user._id });

        if (!task) return notFound(res);

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
