import api from "./api";

export const suggestTasks = (goal) => api.post("/ai/suggest-tasks", { goal });
export const generateDailyPlan = (date) =>
  api.post("/ai/generate-daily-plan", { date }, { timeout: 30000 });
export const sendChatMessage = (message, history) =>
  api.post("/ai/chat", { message, history });
