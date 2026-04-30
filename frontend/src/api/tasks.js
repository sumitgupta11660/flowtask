import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export const fetchTasks = (status) =>
  api.get("/tasks", { params: status ? { status } : {} }).then((r) => r.data);

export const createTask = (payload) =>
  api.post("/tasks", payload).then((r) => r.data);

export const updateTask = (id, payload) =>
  api.patch(`/tasks/${id}`, payload).then((r) => r.data);

export const transitionStatus = (id, status) =>
  api.patch(`/tasks/${id}/status`, { status }).then((r) => r.data);

export const deleteTask = (id) =>
  api.delete(`/tasks/${id}`).then((r) => r.data);

export const aiSuggest = (title, description) =>
  api.post("/ai/suggest", { title, description }).then((r) => r.data);
