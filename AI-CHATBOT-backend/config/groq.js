import "dotenv/config";
import Groq from "groq-sdk";

const { GROQ_API_KEY } = process.env;

if (!GROQ_API_KEY) {
  throw new Error(
    "Missing GROQ_API_KEY. Add it to AI-CHATBOT-backend/.env or set it in your shell."
  );
}

const groq = new Groq({ apiKey: GROQ_API_KEY });

export default groq;
