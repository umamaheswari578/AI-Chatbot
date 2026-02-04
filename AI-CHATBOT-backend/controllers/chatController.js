import groq from "../config/groq.js";
import ChatHistory from "../models/ChatHistory.js";
import ChatSession from "../models/ChatSession.js";

const deriveTitle = (message) => {
  const trimmed = message.trim();
  if (!trimmed) return "New Chat";
  return trimmed.length > 40 ? `${trimmed.slice(0, 40)}...` : trimmed;
};

export const sendMessage = async (req, res) => {
  try {
    const { message, sessionId } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    let activeSessionId = sessionId;
    let session = null;

    if (!activeSessionId) {
      session = await ChatSession.create({ title: deriveTitle(message) });
      activeSessionId = session._id.toString();
    } else {
      session = await ChatSession.findById(activeSessionId);
      if (session && session.title === "New Chat") {
        session.title = deriveTitle(message);
      }
    }

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{ role: "user", content: message }]
    });

    const aiReply = completion.choices[0].message.content;

    await ChatHistory.create({
      sessionId: activeSessionId,
      userMessage: message,
      aiReply
    });

    if (session) {
      session.updatedAt = new Date();
      await session.save();
    } else {
      await ChatSession.findByIdAndUpdate(
        activeSessionId,
        { updatedAt: new Date() },
        { new: true }
      );
    }

    res.json({ aiReply, sessionId: activeSessionId });
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ error: err.message || "AI failed" });
  }
};

export const getChatHistory = async (_req, res) => {
  try {
    const history = await ChatHistory
      .find()
      .sort({ createdAt: 1 })
      .limit(100);

    res.json(history);
  } catch (err) {
    console.error("Chat history error:", err);
    res.status(500).json({ error: err.message || "History failed" });
  }
};

export const getSessionHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const history = await ChatHistory
      .find({ sessionId })
      .sort({ createdAt: 1 });

    res.json(history);
  } catch (err) {
    console.error("Session history error:", err);
    res.status(500).json({ error: err.message || "History failed" });
  }
};

export const createSession = async (_req, res) => {
  try {
    const session = await ChatSession.create({ title: "New Chat" });
    res.json(session);
  } catch (err) {
    console.error("Create session error:", err);
    res.status(500).json({ error: err.message || "Session failed" });
  }
};

const hydrateSessionTitles = async (sessions) => {
  const updates = [];

  for (const session of sessions) {
    if (session.title && session.title !== "New Chat") {
      continue;
    }
    const firstMessage = await ChatHistory
      .findOne({ sessionId: session._id })
      .sort({ createdAt: 1 });

    if (firstMessage?.userMessage) {
      const newTitle = deriveTitle(firstMessage.userMessage);
      session.title = newTitle;
      updates.push(session.save());
    }
  }

  if (updates.length > 0) {
    await Promise.all(updates);
  }
};

export const getSessions = async (_req, res) => {
  try {
    const sessions = await ChatSession
      .find()
      .sort({ updatedAt: -1 });

    await hydrateSessionTitles(sessions);

    res.json(sessions);
  } catch (err) {
    console.error("Get sessions error:", err);
    res.status(500).json({ error: err.message || "Sessions failed" });
  }
};
