import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d"
    });

const userResponse = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email
});

// POST /api/auth/register
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const exists = await User.findOne({ email });
        if (exists) {
            return res
                .status(409)
                .json({ success: false, message: "Email is already registered" });
        }

        const user = await User.create({ name, email, password });

        res.status(201).json({
            success: true,
            message: "Registered successfully",
            token: generateToken(user._id),
            user: userResponse(user)
        });
    } catch (error) {
        // Duplicate email from a race between two requests
        if (error.code === 11000) {
            return res
                .status(409)
                .json({ success: false, message: "Email is already registered" });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/auth/login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).select("+password");

        // Same message for unknown email and wrong password
        if (!user || !(await user.comparePassword(password))) {
            return res
                .status(401)
                .json({ success: false, message: "Invalid email or password" });
        }

        res.status(200).json({
            success: true,
            message: "Logged in successfully",
            token: generateToken(user._id),
            user: userResponse(user)
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/auth/me
export const getMe = (req, res) => {
    res.status(200).json({ success: true, user: userResponse(req.user) });
};