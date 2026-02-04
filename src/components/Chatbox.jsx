import { useEffect, useMemo, useRef, useState } from "react";
import {
  sendMessage,
  getSessionHistory,
  getSessions,
  createSession
} from "../services/api";
import "./Chatbox.css";

function ChatBox() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    getSessions()
      .then(res => {
        const list = res.data || [];
        setSessions(list);
        if (list.length > 0) {
          setActiveSessionId(list[0]._id);
        }
      })
      .catch(err => {
        console.error("Sessions load failed:", err);
      });
  }, []);

  useEffect(() => {
    if (!activeSessionId) {
      setMessages([]);
      return;
    }
    getSessionHistory(activeSessionId)
      .then(res => {
        const formatted = res.data.flatMap(chat => ([
          { role: "user", text: chat.userMessage },
          { role: "ai", text: chat.aiReply }
        ]));
        setMessages(formatted);
        setError("");
      })
      .catch(err => {
        console.error("History load failed:", err);
        setError("History is unavailable right now.");
      });
  }, [activeSessionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const activeTitle = useMemo(() => {
    const active = sessions.find(s => s._id === activeSessionId);
    return active?.title || "New Chat";
  }, [sessions, activeSessionId]);

  const handleNewChat = async () => {
    try {
      const res = await createSession();
      const newSession = res.data;
      setSessions(prev => [newSession, ...prev]);
      setActiveSessionId(newSession._id);
      setMessages([]);
      setError("");
    } catch (err) {
      console.error("Create session failed:", err);
      setError("Could not create a new chat.");
    }
  };

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    setError("");

    setMessages(prev => ([
      ...prev,
      { role: "user", text: trimmed }
    ]));

    setText("");

    try {
      const res = await sendMessage(trimmed, activeSessionId || undefined);
      const aiReply = res.data.aiReply ?? res.data.reply ?? "No reply received.";
      const returnedSessionId = res.data.sessionId;
      if (returnedSessionId && returnedSessionId !== activeSessionId) {
        setActiveSessionId(returnedSessionId);
        setSessions(prev => {
          if (prev.some(s => s._id === returnedSessionId)) return prev;
          return [{ _id: returnedSessionId, title: "New Chat" }, ...prev];
        });
      }
      setMessages(prev => ([
        ...prev,
        { role: "ai", text: aiReply }
      ]));
    } catch (err) {
      console.error("Send failed:", err);
      setError("Message failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-shell">
      <section className="chat-panel">
        <aside className="chat-sidebar">
          <div className="sidebar-header">
            <div className="brand">
              <span className="brand-dot" />
              AI Chatbot
            </div>
            <button className="new-chat-btn" onClick={handleNewChat}>
              New Chat
            </button>
          </div>
          <div className="sidebar-list">
            {sessions.length === 0 && (
              <p className="sidebar-empty">No chats yet.</p>
            )}
            {sessions.map(session => (
              <button
                key={session._id}
                className={`sidebar-item ${session._id === activeSessionId ? "active" : ""}`}
                onClick={() => setActiveSessionId(session._id)}
              >
                <span className="sidebar-title">{session.title || "New Chat"}</span>
                <span className="sidebar-meta">Session</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="chat-main">
          <header className="chat-header">
            <div className="chat-title">
              <h1>{activeTitle}</h1>
              <p>Your Groq-powered assistant</p>
            </div>
            <div className="chat-status">
              <span className="status-dot" />
              {loading ? "Thinking..." : "Online"}
            </div>
          </header>

          <div className="chat-history">
          {messages.length === 0 && (
            <p className="chat-empty">Start the conversation -- your history will appear here.</p>
          )}

          {messages.map((m, i) => (
            <div key={`${m.role}-${i}`} className={`bubble ${m.role}`}>
              <div>{m.text}</div>
              <div className="bubble-meta">{m.role === "user" ? "You" : "Assistant"}</div>
            </div>
          ))}

          {loading && (
            <div className="bubble ai">
              <div className="typing">...</div>
              <div className="bubble-meta">Assistant</div>
            </div>
          )}

          <div ref={endRef} />
          </div>

          <footer className="chat-input">
            <div className="input-row">
              <textarea
                className="chat-textarea"
                placeholder="Ask anything..."
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />
              <button className="send-btn" onClick={handleSend} disabled={loading || !text.trim()}>
                {loading ? "Sending..." : "Send"}
              </button>
            </div>
            <div className="helper-row">
              <span>{error || "Press Enter to send, Shift+Enter for a new line."}</span>
              <span>{messages.length} messages</span>
            </div>
          </footer>
        </div>
      </section>
    </div>
  );
}

export default ChatBox;
