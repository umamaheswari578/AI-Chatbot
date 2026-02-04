import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api/chat"
});

export const sendMessage = (message, sessionId) =>
  API.post("/", { message, sessionId });

export const getChatHistory = () =>
  API.get("/history");

export const getSessionHistory = (sessionId) =>
  API.get(`/history/${sessionId}`);

export const getSessions = () =>
  API.get("/sessions");

export const createSession = () =>
  API.post("/sessions");
