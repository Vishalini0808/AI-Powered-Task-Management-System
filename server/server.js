
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

// if (!process.env.JWT_SECRET) {
//     console.error("JWT_SECRET is missing in .env");
//     process.exit(1);
// }

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "AI Task Management API is running"
    });
});

// routeAPI
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/ai", aiRoutes);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});



//endpoints:
// POST http://localhost:3000/api/tasks/createTask
// GET http://localhost:3000/api/tasks/getTasks
// PATCH http://localhost:3000/api/tasks/updateTask/:id