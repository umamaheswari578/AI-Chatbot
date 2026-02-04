import { useState } from "react";
import { sendMessage } from "../services/api";
import Message from "../components/Message";

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", text: input };
    setMessages([...messages, userMsg]);
    setInput("");

    const res = await sendMessage(input);

    setMessages((prev) => [
      ...prev,
      { role: "ai", text: res.aiReply }
    ]);
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center">
      <div className="w-full max-w-3xl h-[80vh] rounded-2xl bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl p-6 flex flex-col">
        <div className="flex-1 overflow-y-auto space-y-4">
          {messages.map((m, i) => (
            <Message key={i} role={m.role} text={m.text} />
          ))}
        </div>

        <div className="flex gap-2 mt-4">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-white/10 backdrop-blur-md text-white rounded-xl px-4 py-3 outline-none border border-white/20"
            placeholder="Ask anything..."
          />
          <button
            onClick={handleSend}
            className="px-6 rounded-xl bg-blue-500/70 hover:bg-blue-500 text-white font-semibold"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
