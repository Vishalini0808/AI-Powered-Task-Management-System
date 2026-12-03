
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";

dotenv.config();

// stop early with a clear message if a required setting is missing
const requiredEnv = ["MONGO_URI", "JWT_SECRET", "GEMINI_API_KEY"];
const missingEnv = requiredEnv.filter((name) => !process.env[name]);

if (missingEnv.length > 0) {
    console.error(`Missing required environment variables: ${missingEnv.join(", ")}`);
    process.exit(1);
}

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

// error handling route
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
});



//endpoints:
// POST http://localhost:3000/api/tasks/createTask
// GET http://localhost:3000/api/tasks/getTasks
// PATCH http://localhost:3000/api/tasks/updateTask/:id

// User:
//  "email": "pooja.test@gmail.com",
//   "password": "pooja.test@12345"

// "email": "vishali.test@gmail.com", 
// "password": "Vishali@123"

// "email": "raghul.test@gmail.com",
// "password" : "Raghul@123"