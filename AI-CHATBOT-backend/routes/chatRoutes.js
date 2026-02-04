import express from "express";
import {
  sendMessage,
  getChatHistory,
  getSessionHistory,
  createSession,
  getSessions
} from "../controllers/chatController.js";

const router = express.Router();

router.post("/", sendMessage);
router.get("/history", getChatHistory);
router.get("/history/:sessionId", getSessionHistory);
router.get("/sessions", getSessions);
router.post("/sessions", createSession);

export default router;
