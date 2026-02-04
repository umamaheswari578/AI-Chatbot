import mongoose from "mongoose";

const chatSessionSchema = new mongoose.Schema(
  {
    title: { type: String, default: "New Chat" }
  },
  { timestamps: true }
);

export default mongoose.model("ChatSession", chatSessionSchema);
