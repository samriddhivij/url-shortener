import axios from "axios";

// Set VITE_API_URL in a .env file when deploying (points to your Render
// backend URL). Falls back to localhost for local development.
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
});

export const shortenUrl = (originalUrl) =>
  api.post("/shorten", { originalUrl }).then((res) => res.data);

export const getAnalytics = (code) =>
  api.get(`/analytics/${code}`).then((res) => res.data);

export default api;
