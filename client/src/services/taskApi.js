import api from "./api";

// lets other parts of the app (e.g. the notification bell) know that task data changed
const notifyTasksChanged = (response) => {
    window.dispatchEvent(new Event("tasks:changed"));
    return response;
};

export const getTasks = () => api.get("/tasks/getTasks", { timeout: 15000 });
export const getDashboard = () => api.get("/tasks/dashboard", { timeout: 15000 });
export const createTask = (task) => api.post("/tasks/createTask", task).then(notifyTasksChanged);
export const updateTask = (id, task) => api.patch(`/tasks/updateTask/${id}`, task).then(notifyTasksChanged);
export const deleteTask = (id) => api.delete(`/tasks/${id}`).then(notifyTasksChanged);
