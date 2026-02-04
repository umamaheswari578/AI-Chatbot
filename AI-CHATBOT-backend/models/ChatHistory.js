import mongoose from "mongoose";

const chatHistorySchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ChatSession",
      required: true
    },
    userMessage: { type: String, required: true },
    aiReply: { type: String, required: true }
  },
  { timestamps: true }
);

export default mongoose.model("ChatHistory", chatHistorySchema);


