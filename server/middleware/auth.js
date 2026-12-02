import jwt from "jsonwebtoken";
import User from "../models/User.js";

const unauthorized = (res, message) =>
    res.status(401).json({ success: false, message });

// Protects routes: expects  Authorization: Bearer <token>
export const protect = async (req, res, next) => {
    const header = req.headers.authorization;

    if (!header || !header.startsWith("Bearer ")) {
        return unauthorized(res, "Not authorized, token missing");
    }

    try {
        const token = header.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);
        if (!user) return unauthorized(res, "User no longer exists");

        req.user = user;
        next();
    } catch {
        unauthorized(res, "Not authorized, token invalid or expired");
    }
};